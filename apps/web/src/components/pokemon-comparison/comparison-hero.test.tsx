import { describe, expect, mock, test } from "bun:test";
import type { PokemonDetails } from "@pokemon-finder/api/pokemon/models";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";

mock.module("next/navigation", () => ({
	useRouter: () => ({ push: () => undefined }),
}));

const { default: ComparisonHero } = await import("./comparison-hero");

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

	test("renders a selectable empty right slot without comparison insights", () => {
		const html = renderToStaticMarkup(
			<QueryClientProvider client={new QueryClient()}>
				<ComparisonHero left={pikachu} />
			</QueryClientProvider>,
		);

		expect(html).toContain("Choisir un adversaire");
		expect(html).toContain('aria-label="Rechercher un adversaire"');
		expect(html).not.toContain("Écart total");
		expect(html).not.toContain("Différence la plus marquée");
	});

	test("renders an accessible close link only for the right Pokémon", () => {
		const html = renderToStaticMarkup(
			<ComparisonHero left={pikachu} right={pikachu} />,
		);

		expect(html).toContain('aria-label="Retirer Pikachu"');
		expect(html).toContain('href="/compare/pikachu"');
		expect(html.match(/aria-label="Retirer Pikachu"/g)).toHaveLength(1);
	});
});
