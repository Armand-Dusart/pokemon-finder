import {
	bigint,
	integer,
	pgEnum,
	pgTable,
	primaryKey,
	timestamp,
	uniqueIndex,
	varchar,
} from "drizzle-orm/pg-core";

export const matchupEffectivenessEnum = pgEnum("matchup_effectiveness", [
	"weak",
	"resist",
	"neutral",
]);

export const pokemonFormKindEnum = pgEnum("pokemon_form_kind", [
	"standard",
	"mega",
	"primal",
]);

export const pokemon = pgTable(
	"pokemon",
	{
		id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
		pokedexNumber: integer("pokedex_number").notNull(),
		slug: varchar("slug", { length: 64 }).notNull(),
		nameFr: varchar("name_fr", { length: 128 }).notNull(),
		nameEn: varchar("name_en", { length: 128 }).notNull(),
		imageUrl: varchar("image_url", { length: 512 }).notNull(),
		primaryType: varchar("primary_type", { length: 32 }).notNull(),
		secondaryType: varchar("secondary_type", { length: 32 }),
		formKind: pokemonFormKindEnum("form_kind").default("standard").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [uniqueIndex("pokemon_slug_unique").on(table.slug)],
);

export const pokemonStats = pgTable("pokemon_stats", {
	pokemonId: integer("pokemon_id")
		.primaryKey()
		.references(() => pokemon.id, { onDelete: "cascade" }),
	hp: integer("hp").notNull(),
	attack: integer("attack").notNull(),
	defense: integer("defense").notNull(),
	specialAttack: integer("special_attack").notNull(),
	specialDefense: integer("special_defense").notNull(),
	speed: integer("speed").notNull(),
});

export const pokemonSearchStats = pgTable("pokemon_search_stats", {
	pokemonId: integer("pokemon_id")
		.primaryKey()
		.references(() => pokemon.id, { onDelete: "cascade" }),
	viewCount: bigint("view_count", { mode: "number" }).default(0).notNull(),
	lastViewedAt: timestamp("last_viewed_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
});

export const pokemonEvolutions = pgTable(
	"pokemon_evolutions",
	{
		fromPokemonId: integer("from_pokemon_id")
			.notNull()
			.references(() => pokemon.id, { onDelete: "cascade" }),
		toPokemonId: integer("to_pokemon_id")
			.notNull()
			.references(() => pokemon.id, { onDelete: "cascade" }),
		orderIndex: integer("order_index").notNull(),
		stage: integer("stage"),
		parentPokemonId: integer("parent_pokemon_id").references(() => pokemon.id, {
			onDelete: "cascade",
		}),
	},
	(table) => [
		primaryKey({ columns: [table.fromPokemonId, table.toPokemonId] }),
	],
);

export const pokemonTypeMatchups = pgTable(
	"pokemon_type_matchups",
	{
		pokemonId: integer("pokemon_id")
			.notNull()
			.references(() => pokemon.id, { onDelete: "cascade" }),
		targetType: varchar("target_type", { length: 32 }).notNull(),
		effectiveness: matchupEffectivenessEnum("effectiveness").notNull(),
	},
	(table) => [primaryKey({ columns: [table.pokemonId, table.targetType] })],
);
