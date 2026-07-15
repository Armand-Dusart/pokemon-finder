# Pokémon Leaderboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an all-time top-five leaderboard to the home page, counting each successfully displayed Pokémon detail page.

**Architecture:** Store one aggregate view counter per cached Pokémon in PostgreSQL and expose dedicated oRPC procedures for atomic recording and top-five retrieval. The detail page records a view only after valid data is displayed; a focused client component renders leaderboard loading, empty, error, and success states without affecting search or detail-page availability.

**Tech Stack:** Next.js 16, React 19, TypeScript, HeroUI 3, TanStack Query, oRPC, Drizzle ORM, PostgreSQL, Bun test.

## Global Constraints

- Count only successful `/pokemon/:slug` detail-page displays; do not count autocomplete or comparison queries.
- Count direct navigation, internal navigation, and browser refresh as separate views.
- Keep an all-time total and return at most five entries.
- Sort by view count descending, then French display name ascending.
- Database failures must never block a Pokémon detail page.
- Preserve the repository's current uncommitted changes and existing visual language.

---

## File Structure

- `packages/db/src/schema/pokemon.ts`: define the aggregate `pokemonSearchStats` table.
- `packages/db/src/migrations/0001_pokemon_search_stats.sql`: generated SQL migration for the new table.
- `packages/db/src/migrations/meta/0001_snapshot.json`: generated Drizzle schema snapshot.
- `packages/db/src/migrations/meta/_journal.json`: register migration `0001_pokemon_search_stats`.
- `packages/api/src/pokemon/models.ts`: define and export the leaderboard contract.
- `packages/api/src/pokemon/models.test.ts`: validate the new contract.
- `packages/api/src/pokemon/store.ts`: atomically increment counters and query ranked entries.
- `packages/api/src/pokemon/service.ts`: normalize inputs and degrade safely when PostgreSQL is unavailable.
- `packages/api/src/pokemon/service.test.ts`: cover recording, ranking delegation, and database failure behavior.
- `packages/api/src/routers/index.ts`: expose `recordPokemonView` and `getPokemonLeaderboard`.
- `apps/web/src/app/pokemon/[slug]/pokemon-page-client.tsx`: record one view after each successful page mount.
- `apps/web/src/components/pokemon-leaderboard/pokemon-leaderboard.tsx`: render the leaderboard and its states.
- `apps/web/src/components/pokemon-leaderboard/index.ts`: export the component.
- `apps/web/src/app/page.tsx`: place the leaderboard below the existing hero.

---

### Task 1: Persistence and shared leaderboard contract

**Files:**
- Modify: `packages/db/src/schema/pokemon.ts`
- Create: `packages/db/src/migrations/0001_pokemon_search_stats.sql`
- Create: `packages/db/src/migrations/meta/0001_snapshot.json`
- Modify: `packages/db/src/migrations/meta/_journal.json`
- Modify: `packages/api/src/pokemon/models.ts`
- Create: `packages/api/src/pokemon/models.test.ts`

**Interfaces:**
- Produces: `pokemonSearchStats`, keyed by `pokemonId`, with `viewCount` and `lastViewedAt`.
- Produces: `PokemonLeaderboardEntry = PokemonSearchResult & { viewCount: number }`.
- Produces: `pokemonLeaderboardEntrySchema`.

- [ ] **Step 1: Write the failing contract test**

```ts
import { describe, expect, test } from "bun:test";

import { pokemonLeaderboardEntrySchema } from "./models";

describe("pokemonLeaderboardEntrySchema", () => {
  test("accepts a ranked Pokemon with a non-negative view count", () => {
    expect(
      pokemonLeaderboardEntrySchema.parse({
        slug: "pikachu",
        name: "Pikachu",
        imageUrl: "https://example.com/pikachu.png",
        types: [{ key: "electric", label: "Électrik" }],
        viewCount: 12,
      }),
    ).toMatchObject({ slug: "pikachu", viewCount: 12 });
  });

  test("rejects a negative view count", () => {
    expect(() =>
      pokemonLeaderboardEntrySchema.parse({
        slug: "pikachu",
        name: "Pikachu",
        imageUrl: "https://example.com/pikachu.png",
        types: [{ key: "electric", label: "Électrik" }],
        viewCount: -1,
      }),
    ).toThrow();
  });
});
```

- [ ] **Step 2: Run the contract test and verify RED**

Run: `bun test packages/api/src/pokemon/models.test.ts`

Expected: FAIL because `pokemonLeaderboardEntrySchema` is not exported.

- [ ] **Step 3: Add the schema and type**

Append to `packages/api/src/pokemon/models.ts`:

```ts
export const pokemonLeaderboardEntrySchema = pokemonSearchResultSchema.extend({
  viewCount: z.number().int().nonnegative(),
});

export type PokemonLeaderboardEntry = z.infer<typeof pokemonLeaderboardEntrySchema>;
```

- [ ] **Step 4: Add the aggregate table**

Add `bigint` to the Drizzle imports and define:

```ts
export const pokemonSearchStats = pgTable("pokemon_search_stats", {
  pokemonId: integer("pokemon_id")
    .primaryKey()
    .references(() => pokemon.id, { onDelete: "cascade" }),
  viewCount: bigint("view_count", { mode: "number" }).default(0).notNull(),
  lastViewedAt: timestamp("last_viewed_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
```

- [ ] **Step 5: Generate and inspect the migration**

Run from `packages/db`: `bun run db:generate --name pokemon_search_stats`

Expected: Drizzle creates `0001_pokemon_search_stats.sql`, `meta/0001_snapshot.json`, and updates `meta/_journal.json`. Confirm the SQL creates `pokemon_search_stats`, a primary key on `pokemon_id`, a cascading foreign key, `view_count bigint DEFAULT 0 NOT NULL`, and `last_viewed_at`.

- [ ] **Step 6: Run the contract test and type check**

Run: `bun test packages/api/src/pokemon/models.test.ts`

Expected: 2 tests pass.

Run: `bun run check-types`

Expected: all workspace type checks pass.

- [ ] **Step 7: Commit the persistence contract**

```bash
git add packages/db/src/schema/pokemon.ts packages/db/src/migrations packages/api/src/pokemon/models.ts packages/api/src/pokemon/models.test.ts
git commit -m "feat: add pokemon view statistics schema"
```

---

### Task 2: Leaderboard service and oRPC procedures

**Files:**
- Modify: `packages/api/src/pokemon/store.ts`
- Modify: `packages/api/src/pokemon/service.ts`
- Modify: `packages/api/src/pokemon/service.test.ts`
- Modify: `packages/api/src/routers/index.ts`

**Interfaces:**
- Consumes: `PokemonLeaderboardEntry` and `pokemonSearchStats` from Task 1.
- Produces: `store.recordView(slug: string): Promise<boolean>`.
- Produces: `store.getLeaderboard(limit: number): Promise<PokemonLeaderboardEntry[]>`.
- Produces: `service.recordPokemonView(slug: string): Promise<{ recorded: boolean }>`.
- Produces: `service.getPokemonLeaderboard(): Promise<PokemonLeaderboardEntry[]>`.
- Produces oRPC procedures: `recordPokemonView` and `getPokemonLeaderboard`.

- [ ] **Step 1: Extend test doubles and write failing service tests**

Add `recordView` and `getLeaderboard` mocks to every store test double, then add:

```ts
test("records a normalized Pokemon detail view", async () => {
  const store = createStoreDouble();
  store.recordView = mock(async () => true);
  const service = createPokemonService(store, providerDouble);

  await expect(service.recordPokemonView(" Pikachu ")).resolves.toEqual({ recorded: true });
  expect(store.recordView).toHaveBeenCalledWith("pikachu");
});

test("does not fail the page when recording is unavailable", async () => {
  const store = createStoreDouble();
  store.recordView = mock(async () => {
    throw createConnectionRefusedError();
  });
  const service = createPokemonService(store, providerDouble);

  await expect(service.recordPokemonView("pikachu")).resolves.toEqual({ recorded: false });
});

test("returns the top five leaderboard entries", async () => {
  const store = createStoreDouble();
  store.getLeaderboard = mock(async () => [{ ...searchResult, viewCount: 12 }]);
  const service = createPokemonService(store, providerDouble);

  await expect(service.getPokemonLeaderboard()).resolves.toEqual([
    { ...searchResult, viewCount: 12 },
  ]);
  expect(store.getLeaderboard).toHaveBeenCalledWith(5);
});

test("returns an empty leaderboard when the database is unavailable", async () => {
  const store = createStoreDouble();
  store.getLeaderboard = mock(async () => {
    throw createConnectionRefusedError();
  });
  const service = createPokemonService(store, providerDouble);

  await expect(service.getPokemonLeaderboard()).resolves.toEqual([]);
});
```

`createStoreDouble()` must return all five store methods (`search`, `findBySlug`, `save`, `recordView`, `getLeaderboard`) and `providerDouble` must expose both provider methods.

- [ ] **Step 2: Run service tests and verify RED**

Run: `bun test packages/api/src/pokemon/service.test.ts`

Expected: FAIL because the leaderboard service methods do not exist.

- [ ] **Step 3: Implement atomic store methods**

Import `asc`, `desc`, and `pokemonSearchStats`. Add to the returned store:

```ts
async recordView(slug: string): Promise<boolean> {
  const [record] = await database
    .select({ id: pokemon.id })
    .from(pokemon)
    .where(eq(pokemon.slug, slug))
    .limit(1);

  if (!record) return false;

  await database
    .insert(pokemonSearchStats)
    .values({ pokemonId: record.id, viewCount: 1 })
    .onConflictDoUpdate({
      target: pokemonSearchStats.pokemonId,
      set: {
        viewCount: sql`${pokemonSearchStats.viewCount} + 1`,
        lastViewedAt: sql`now()`,
      },
    });

  return true;
},

async getLeaderboard(limit: number): Promise<PokemonLeaderboardEntry[]> {
  const records = await database
    .select({ pokemon: pokemon, viewCount: pokemonSearchStats.viewCount })
    .from(pokemonSearchStats)
    .innerJoin(pokemon, eq(pokemon.id, pokemonSearchStats.pokemonId))
    .orderBy(desc(pokemonSearchStats.viewCount), asc(pokemon.nameFr))
    .limit(limit);

  return records.map(({ pokemon: record, viewCount }) => ({
    ...toPokemonIdentity(record),
    viewCount,
  }));
},
```

- [ ] **Step 4: Implement resilient service methods**

Extend `PokemonStore` with the two signatures above, then add:

```ts
async recordPokemonView(slug: string) {
  const normalizedSlug = normalizePokemonSlug(slug);
  if (!normalizedSlug) return { recorded: false };

  const result = await runStoreOperation(() => store.recordView(normalizedSlug));
  return { recorded: result === DB_UNAVAILABLE ? false : result };
},

async getPokemonLeaderboard() {
  const result = await runStoreOperation(() => store.getLeaderboard(5));
  return result === DB_UNAVAILABLE ? [] : result;
},
```

- [ ] **Step 5: Expose validated oRPC procedures**

Import `pokemonLeaderboardEntrySchema` and add:

```ts
recordPokemonView: publicProcedure
  .input(z.object({ slug: z.string().trim().min(1) }))
  .output(z.object({ recorded: z.boolean() }))
  .handler(({ input }) => pokemonService.recordPokemonView(input.slug)),
getPokemonLeaderboard: publicProcedure
  .output(z.array(pokemonLeaderboardEntrySchema).max(5))
  .handler(() => pokemonService.getPokemonLeaderboard()),
```

- [ ] **Step 6: Run tests and type checks**

Run: `bun test packages/api/src/pokemon/service.test.ts packages/api/src/pokemon/models.test.ts`

Expected: all tests pass.

Run: `bun run check-types`

Expected: all workspace type checks pass.

- [ ] **Step 7: Commit API behavior**

```bash
git add packages/api/src/pokemon/store.ts packages/api/src/pokemon/service.ts packages/api/src/pokemon/service.test.ts packages/api/src/routers/index.ts
git commit -m "feat: expose pokemon leaderboard API"
```

---

### Task 3: Record successful detail-page views

**Files:**
- Create: `apps/web/src/app/pokemon/[slug]/pokemon-view-tracking.ts`
- Create: `apps/web/src/app/pokemon/[slug]/pokemon-view-tracking.test.ts`
- Modify: `apps/web/src/app/pokemon/[slug]/pokemon-page-client.tsx`

**Interfaces:**
- Consumes: `orpc.recordPokemonView` from Task 2.
- Produces: one best-effort mutation per successfully displayed Pokémon identity and component mount.

- [ ] **Step 1: Write the failing duplicate-effect guard test**

```ts
import { describe, expect, test } from "bun:test";

import { shouldRecordPokemonView } from "./pokemon-view-tracking";

describe("shouldRecordPokemonView", () => {
  test("records a loaded slug only once per mount", () => {
    expect(shouldRecordPokemonView(null, "pikachu")).toBe(true);
    expect(shouldRecordPokemonView("pikachu", "pikachu")).toBe(false);
    expect(shouldRecordPokemonView("pikachu", "evoli")).toBe(true);
  });

  test("does not record before a Pokemon is loaded", () => {
    expect(shouldRecordPokemonView(null, undefined)).toBe(false);
  });
});
```

- [ ] **Step 2: Run the test and verify RED**

Run: `bun test 'apps/web/src/app/pokemon/[slug]/pokemon-view-tracking.test.ts'`

Expected: FAIL because `pokemon-view-tracking` does not exist.

- [ ] **Step 3: Implement the guard**

```ts
export function shouldRecordPokemonView(
  recordedSlug: string | null,
  loadedSlug: string | undefined,
) {
  return Boolean(loadedSlug && recordedSlug !== loadedSlug);
}
```

- [ ] **Step 4: Add the mutation and duplicate-effect guard**

Import `useMutation`, `useEffect`, and `useRef`, then add inside `PokemonPageClient`:

```ts
const recordedSlug = useRef<string | null>(null);
const recordView = useMutation(
  orpc.recordPokemonView.mutationOptions({
    onError: () => undefined,
  }),
);

useEffect(() => {
  const loadedSlug = pokemonQuery.data?.identity.slug;
  if (!shouldRecordPokemonView(recordedSlug.current, loadedSlug)) return;

  if (!loadedSlug) return;
  recordedSlug.current = loadedSlug;
  recordView.mutate({ slug: loadedSlug });
}, [pokemonQuery.data?.identity.slug, recordView.mutate]);
```

Keep the mutation outside the render branches so hook order stays stable. The ref prevents React Strict Mode or query refetches from double-counting within the same mount; a refresh creates a new mount and therefore a new count.

- [ ] **Step 5: Verify GREEN and detail-page types**

Run: `bun test 'apps/web/src/app/pokemon/[slug]/pokemon-view-tracking.test.ts'`

Expected: 2 tests pass.

Run: `bun run check-types`

Expected: all workspace type checks pass with no hook-order or oRPC type errors.

- [ ] **Step 6: Commit tracking**

```bash
git add 'apps/web/src/app/pokemon/[slug]/pokemon-view-tracking.ts' 'apps/web/src/app/pokemon/[slug]/pokemon-view-tracking.test.ts' 'apps/web/src/app/pokemon/[slug]/pokemon-page-client.tsx'
git commit -m "feat: record pokemon detail views"
```

---

### Task 4: Render the home-page leaderboard

**Files:**
- Create: `apps/web/src/components/pokemon-leaderboard/pokemon-leaderboard.tsx`
- Create: `apps/web/src/components/pokemon-leaderboard/pokemon-leaderboard-state.ts`
- Create: `apps/web/src/components/pokemon-leaderboard/pokemon-leaderboard-state.test.ts`
- Create: `apps/web/src/components/pokemon-leaderboard/index.ts`
- Modify: `apps/web/src/app/page.tsx`

**Interfaces:**
- Consumes: `orpc.getPokemonLeaderboard` and `PokemonLeaderboardEntry` from Tasks 1-2.
- Produces: `<PokemonLeaderboard />`, a responsive section with loading, empty, error, and ranked states.

- [ ] **Step 1: Write the failing state-selection test**

```ts
import { describe, expect, test } from "bun:test";

import { getPokemonLeaderboardState } from "./pokemon-leaderboard-state";

describe("getPokemonLeaderboardState", () => {
  test("selects loading, error, empty and ready states", () => {
    expect(getPokemonLeaderboardState({ isPending: true, isError: false, entryCount: 0 })).toBe("loading");
    expect(getPokemonLeaderboardState({ isPending: false, isError: true, entryCount: 0 })).toBe("error");
    expect(getPokemonLeaderboardState({ isPending: false, isError: false, entryCount: 0 })).toBe("empty");
    expect(getPokemonLeaderboardState({ isPending: false, isError: false, entryCount: 2 })).toBe("ready");
  });
});
```

- [ ] **Step 2: Run the test and verify RED**

Run: `bun test apps/web/src/components/pokemon-leaderboard/pokemon-leaderboard-state.test.ts`

Expected: FAIL because `pokemon-leaderboard-state` does not exist.

- [ ] **Step 3: Implement the state selector**

```ts
type LeaderboardStateInput = {
  isPending: boolean;
  isError: boolean;
  entryCount: number;
};

export function getPokemonLeaderboardState(input: LeaderboardStateInput) {
  if (input.isPending) return "loading" as const;
  if (input.isError) return "error" as const;
  if (input.entryCount === 0) return "empty" as const;
  return "ready" as const;
}
```

- [ ] **Step 4: Create the focused leaderboard component**

Implement a client component that calls:

```ts
const leaderboard = useQuery(orpc.getPokemonLeaderboard.queryOptions());
```

Render a semantic `<section aria-labelledby="pokemon-leaderboard-title">` containing:

- heading `Les plus recherchés` and cumulative-period copy;
- five fixed-height loading placeholders with `aria-busy="true"`;
- error copy `Le classement est momentanément indisponible.`;
- empty copy `Consulte une première fiche pour lancer le classement.`;
- an ordered list where each `Link` targets `/pokemon/${entry.slug}` and displays rank, image with empty alt text, name, `PokemonTypeChip` values, and `${entry.viewCount} ouverture(s)`.

Use the established home-page tokens and patterns only: `border-[3px] border-black`, rounded corners, existing theme backgrounds, and visible hover/focus states. Use one column on small screens and a compact multi-column grid from `md` upward.

- [ ] **Step 5: Add the barrel export**

```ts
export { default } from "./pokemon-leaderboard";
```

- [ ] **Step 6: Mount it below the hero**

In `apps/web/src/app/page.tsx`, import `PokemonLeaderboard` and render it immediately after the existing hero `section`, with enough top spacing to preserve the current composition.

- [ ] **Step 7: Verify GREEN, types and production rendering**

Run: `bun test apps/web/src/components/pokemon-leaderboard/pokemon-leaderboard-state.test.ts`

Expected: 1 test passes.

Run: `bun run check-types`

Expected: all workspace type checks pass.

Run: `bun run build`

Expected: the Next.js application and all Turborepo packages build successfully.

- [ ] **Step 8: Commit the home-page UI**

```bash
git add apps/web/src/components/pokemon-leaderboard apps/web/src/app/page.tsx
git commit -m "feat: add pokemon leaderboard to home page"
```

---

### Task 5: End-to-end verification

**Files:**
- Verify only; modify a scoped feature file only if a verification failure reveals a defect.

**Interfaces:**
- Consumes all preceding tasks.
- Produces fresh evidence that the feature meets the approved specification.

- [ ] **Step 1: Run all targeted API tests**

Run: `bun test packages/api/src/pokemon`

Expected: all Pokémon API tests pass with zero failures.

- [ ] **Step 2: Run repository checks**

Run: `bun run check-types`

Expected: all type checks pass.

Run: `bun run build`

Expected: all builds pass.

- [ ] **Step 3: Apply the migration to the configured development database**

Run: `bun run db:migrate`

Expected: migration `0001_pokemon_search_stats` applies successfully. If no development database is configured, report this check as unverified instead of changing environment configuration.

- [ ] **Step 4: Verify in the browser**

At desktop and 390px mobile widths:

1. Open the home page and confirm the empty or existing leaderboard state is stable.
2. Open a valid Pokémon detail page, return home, and confirm its count increments once.
3. Refresh that detail page, return home, and confirm one additional increment.
4. Trigger autocomplete without opening a detail page and confirm the count does not change.
5. Open a comparison page and confirm its data loads do not change counts.
6. Navigate every leaderboard link by keyboard and confirm visible focus and correct destinations.

- [ ] **Step 5: Review the final diff**

Run: `git diff --check HEAD~4..HEAD` and `git status --short`.

Expected: no whitespace errors; only planned leaderboard files are included in feature commits, while pre-existing user changes remain untouched.
