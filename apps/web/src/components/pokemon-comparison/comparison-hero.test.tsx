import { describe, expect, test } from "bun:test";
import type { PokemonDetails } from "@pokemon-finder/api/pokemon/models";
import { renderToStaticMarkup } from "react-dom/server";

import ComparisonHero from "./comparison-hero";

const pikachu: PokemonDetails = {
	identity: {
		slug: "pikachu",
		name: "Pikachu",
		pokedexNumber: 25,
		imageUrl: "https://example.com/pikachu.png",
		types: [{ key: "electric", label: "Électrik" }],
		formKind: "standard",
	},
	evolutions: [],
	matchups: {
		weak: ["Sol"],
		resist: ["Électrik"],
		neutral: [],
	},
	stats: {
		hp: 35,
		attack: 55,
		defense: 40,
		specialAttack: 50,
		specialDefense: 50,
		speed: 90,
	},
};

describe("ComparisonHero", () => {
	test("starts directly with the compared Pokémon summaries", () => {
		const html = renderToStaticMarkup(
			<ComparisonHero left={pikachu} right={pikachu} />,
		);

		expect(html).not.toContain("Pikachu comparé à Pikachu");
		expect(html).not.toContain(
			"Compare les écarts de profil sans désigner de vainqueur absolu.",
		);
		expect(html).not.toContain("border-b-[3px]");
	});

	test("renders both profile links with the shared pressed interaction", () => {
		const html = renderToStaticMarkup(
			<ComparisonHero left={pikachu} right={pikachu} />,
		);

		expect(html.match(/href="\/pokemon\/pikachu"/g)).toHaveLength(2);
		expect(html.match(/active:translate-y-\[3px\]/g)).toHaveLength(2);
		expect(
			html.match(/active:shadow-\[0_2px_0_0_rgb\(0_0_0\)\]/g),
		).toHaveLength(2);
	});
});
