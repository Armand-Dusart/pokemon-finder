import { describe, expect, mock, test } from "bun:test";
import type { PokemonDetails } from "@pokemon-finder/api/pokemon/models";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";

mock.module("next/navigation", () => ({
	useRouter: () => ({ push: () => undefined }),
}));

const { default: ComparePageClient } = await import("./compare-page-client");
const { orpc } = await import("@/utils/orpc");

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
	matchups: { weak: ["Sol"], resist: ["Électrik"], neutral: [] },
	stats: {
		hp: 35,
		attack: 55,
		defense: 40,
		specialAttack: 50,
		specialDefense: 50,
		speed: 90,
	},
};

describe("ComparePageClient", () => {
	test("renders a partial comparison without statistics or matchups", () => {
		const client = new QueryClient();
		const options = orpc.getPokemonBySlug.queryOptions({
			input: { slug: "pikachu" },
		});
		client.setQueryData(options.queryKey, pikachu);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<ComparePageClient slugA="pikachu" />
			</QueryClientProvider>,
		);

		expect(html).toContain("Choisir un adversaire");
		expect(html).not.toContain("Statistiques de base");
		expect(html).not.toContain("Matchups");
	});
});
