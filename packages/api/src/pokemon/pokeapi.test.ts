import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";

import {
	extractFrenchName,
	fetchPokemonSeoIdentity,
	flattenEvolutionChain,
	pokeApiProvider,
	resetPokeApiCachesForTests,
	resolvePokemonSlug,
} from "./pokeapi";

const originalFetch = globalThis.fetch;

describe("extractFrenchName", () => {
	test("returns french label when available", () => {
		expect(
			extractFrenchName(
				[
					{ language: { name: "en", url: "" }, name: "Bulbasaur" },
					{ language: { name: "fr", url: "" }, name: "Bulbizarre" },
				],
				"Bulbasaur",
			),
		).toBe("Bulbizarre");
	});

	test("falls back to english name when french is missing", () => {
		expect(
			extractFrenchName(
				[{ language: { name: "en", url: "" }, name: "Mew" }],
				"Mew",
			),
		).toBe("Mew");
	});
});

describe("fetchPokemonSeoIdentity", () => {
	afterEach(() => {
		globalThis.fetch = originalFetch;
		resetPokeApiCachesForTests();
	});

	test("retourne le slug canonique, le nom français et l’illustration", async () => {
		globalThis.fetch = mock(async (input: string | URL | Request) => {
			const url = input.toString();

			if (url === "https://pokeapi.co/api/v2/pokemon/charizard") {
				return Response.json({
					id: 6,
					name: "charizard",
					sprites: {
						front_default: "https://example.com/charizard-small.png",
						other: {
							"official-artwork": {
								front_default: "https://example.com/charizard.png",
							},
						},
					},
					species: {
						name: "charizard",
						url: "https://pokeapi.co/api/v2/pokemon-species/6/",
					},
					stats: [],
					types: [{ slot: 1, type: { name: "fire", url: "" } }],
				});
			}

			if (url === "https://pokeapi.co/api/v2/pokemon-species/6/") {
				return Response.json({
					names: [
						{
							language: { name: "fr", url: "" },
							name: "Dracaufeu",
						},
					],
					evolution_chain: {
						url: "https://pokeapi.co/api/v2/evolution-chain/2/",
					},
					varieties: [],
				});
			}

			return new Response(null, { status: 404 });
		}) as typeof fetch;

		await expect(fetchPokemonSeoIdentity("charizard")).resolves.toEqual({
			slug: "charizard",
			name: "Dracaufeu",
			imageUrl: "https://example.com/charizard.png",
		});
	});
});

describe("resolvePokemonSlug", () => {
	beforeEach(() => {
		resetPokeApiCachesForTests();
	});

	afterEach(() => {
		globalThis.fetch = originalFetch;
		resetPokeApiCachesForTests();
	});

	test("resolves a french pokemon name to its canonical slug", async () => {
		globalThis.fetch = mock(async (input: string | URL | Request) => {
			const url = input.toString();

			if (url === "https://pokeapi.co/api/v2/pokemon-species?limit=2000") {
				return new Response(
					JSON.stringify({
						results: [
							{
								name: "charmander",
								url: "https://pokeapi.co/api/v2/pokemon-species/4/",
							},
						],
					}),
					{ status: 200 },
				);
			}

			if (url === "https://pokeapi.co/api/v2/pokemon-species/4/") {
				return new Response(
					JSON.stringify({
						names: [
							{ language: { name: "en", url: "" }, name: "Charmander" },
							{ language: { name: "fr", url: "" }, name: "Salameche" },
						],
						evolution_chain: {
							url: "https://pokeapi.co/api/v2/evolution-chain/2/",
						},
						varieties: [],
					}),
					{ status: 200 },
				);
			}

			return new Response(null, { status: 404 });
		}) as typeof fetch;

		await expect(resolvePokemonSlug("salameche")).resolves.toBe("charmander");
	});

	test("reuses the cached localized index between resolutions", async () => {
		const fetchMock = mock(async (input: string | URL | Request) => {
			const url = input.toString();

			if (url === "https://pokeapi.co/api/v2/pokemon-species?limit=2000") {
				return new Response(
					JSON.stringify({
						results: [
							{
								name: "squirtle",
								url: "https://pokeapi.co/api/v2/pokemon-species/7/",
							},
						],
					}),
					{ status: 200 },
				);
			}

			if (url === "https://pokeapi.co/api/v2/pokemon-species/7/") {
				return new Response(
					JSON.stringify({
						names: [
							{ language: { name: "en", url: "" }, name: "Squirtle" },
							{ language: { name: "fr", url: "" }, name: "Carapuce" },
						],
						evolution_chain: {
							url: "https://pokeapi.co/api/v2/evolution-chain/3/",
						},
						varieties: [],
					}),
					{ status: 200 },
				);
			}

			return new Response(null, { status: 404 });
		});

		globalThis.fetch = fetchMock as typeof fetch;

		await expect(resolvePokemonSlug("carapuce")).resolves.toBe("squirtle");
		await expect(resolvePokemonSlug("squirtle")).resolves.toBe("squirtle");
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});
});

describe("pokeApiProvider.fetchPokemon", () => {
	afterEach(() => {
		globalThis.fetch = originalFetch;
		resetPokeApiCachesForTests();
	});

	test("preserves stages and parent relationships for branched evolutions", async () => {
		const frenchNames = new Map([
			["ralts", "Tarsal"],
			["kirlia", "Kirlia"],
			["gardevoir", "Gardevoir"],
			["gallade", "Gallame"],
		]);

		globalThis.fetch = mock(async (input: string | URL | Request) => {
			const url = input.toString();
			const pokemonMatch = url.match(/\/pokemon\/([^/]+)$/);
			const speciesMatch = url.match(/\/pokemon-species\/([^/]+)$/);

			if (url === "https://pokeapi.co/api/v2/evolution-chain/140/") {
				return Response.json({
					chain: {
						species: { name: "ralts", url: "" },
						evolves_to: [
							{
								species: { name: "kirlia", url: "" },
								evolves_to: [
									{
										species: { name: "gardevoir", url: "" },
										evolves_to: [],
									},
									{
										species: { name: "gallade", url: "" },
										evolves_to: [],
									},
								],
							},
						],
					},
				});
			}

			if (pokemonMatch) {
				const slug = pokemonMatch[1];

				return Response.json({
					id: slug === "gardevoir" ? 282 : 1,
					name: slug,
					sprites: {
						front_default: `https://example.com/${slug}.png`,
						other: {
							"official-artwork": {
								front_default: `https://example.com/${slug}.png`,
							},
						},
					},
					species: {
						name: slug,
						url: `https://pokeapi.co/api/v2/pokemon-species/${slug}`,
					},
					stats: [],
					types: [{ slot: 1, type: { name: "psychic", url: "" } }],
				});
			}

			if (speciesMatch) {
				const slug = speciesMatch[1];

				if (!slug) {
					return new Response(null, { status: 404 });
				}

				return Response.json({
					names: [
						{
							language: { name: "fr", url: "" },
							name: frenchNames.get(slug) ?? slug,
						},
					],
					evolution_chain: {
						url: "https://pokeapi.co/api/v2/evolution-chain/140/",
					},
					varieties: [],
				});
			}

			return new Response(null, { status: 404 });
		}) as typeof fetch;

		const result = await pokeApiProvider.fetchPokemon("gardevoir");

		expect(
			result?.evolutions.map(({ slug, stage, parentSlug }) => ({
				slug,
				stage,
				parentSlug,
			})),
		).toEqual([
			{ slug: "ralts", stage: 1, parentSlug: null },
			{ slug: "kirlia", stage: 2, parentSlug: "ralts" },
			{ slug: "gardevoir", stage: 3, parentSlug: "kirlia" },
			{ slug: "gallade", stage: 3, parentSlug: "kirlia" },
		]);
	});
});

describe("flattenEvolutionChain", () => {
	test("keeps a linear chain in consecutive stages", () => {
		expect(
			flattenEvolutionChain({
				species: { name: "bulbasaur", url: "" },
				evolves_to: [
					{
						species: { name: "ivysaur", url: "" },
						evolves_to: [
							{
								species: { name: "venusaur", url: "" },
								evolves_to: [],
							},
						],
					},
				],
			}),
		).toEqual([
			{ slug: "bulbasaur", stage: 1, parentSlug: null },
			{ slug: "ivysaur", stage: 2, parentSlug: "bulbasaur" },
			{ slug: "venusaur", stage: 3, parentSlug: "ivysaur" },
		]);
	});
});
