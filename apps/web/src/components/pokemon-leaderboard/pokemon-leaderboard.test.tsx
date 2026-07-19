import { describe, expect, test } from "bun:test";
import type { PokemonLeaderboardEntry } from "@pokemon-finder/api/pokemon/models";
import { renderToStaticMarkup } from "react-dom/server";

import { setMockPathname } from "@/test-helpers/mock-pathname.test";

const { LeaderboardList } = await import("./pokemon-leaderboard");

const entries: PokemonLeaderboardEntry[] = Array.from(
	{ length: 5 },
	(_, index) => ({
		slug: `pokemon-${index + 1}`,
		name: `Pokemon ${index + 1}`,
		imageUrl: `https://example.com/pokemon-${index + 1}.png`,
		types: [{ key: "normal", label: "Normal" }],
		formKind: "standard",
		viewCount: 5 - index,
	}),
);

describe("LeaderboardList", () => {
	test("renders a top-three podium followed by honorable mentions", () => {
		setMockPathname("/");

		const html = renderToStaticMarkup(<LeaderboardList entries={entries} />);

		expect(html).toContain('data-leaderboard-group="podium"');
		expect(html).toContain('data-leaderboard-group="honorable-mentions"');
		expect(html).toContain("Mentions honorables");
		expect(html.match(/data-podium-rank=/g)).toHaveLength(3);
		expect(html.match(/data-honorable-rank=/g)).toHaveLength(2);
	});

	test("exposes separate fiche and comparison links for every entry", () => {
		setMockPathname("/");

		const html = renderToStaticMarkup(<LeaderboardList entries={entries} />);

		for (const entry of entries) {
			expect(html).toContain(`href="/pokemon/${entry.slug}"`);
			expect(html).toContain(`href="/compare/${entry.slug}"`);
			expect(html).toContain(`aria-label="Comparer ${entry.name}"`);
		}

		expect(html).not.toMatch(/<a\b(?:(?!<\/a>)[\s\S])*<a\b/);
	});
});
