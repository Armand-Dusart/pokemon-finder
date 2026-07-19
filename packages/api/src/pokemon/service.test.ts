import { describe, expect, mock, test } from "bun:test";

import type {
	PersistedPokemon,
	PokemonDetails,
	PokemonSearchResult,
} from "./models";
import { createPokemonService } from "./service";

const searchResult: PokemonSearchResult = {
	slug: "pikachu",
	name: "Pikachu",
	imageUrl:
		"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
	types: [{ key: "electric", label: "Électrik" }],
};

const evolution = {
	...searchResult,
	stage: 1,
	parentSlug: null,
};

const pokemonDetails: PokemonDetails = {
	identity: {
		slug: "pikachu",
		name: "Pikachu",
		pokedexNumber: 25,
		imageUrl: searchResult.imageUrl,
		types: searchResult.types,
	},
	evolutions: [evolution],
	matchups: {
		weak: ["Sol"],
		resist: ["Acier", "Vol", "Électrik"],
		neutral: ["Normal"],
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

const remotePokemonDetails: PokemonDetails = {
	identity: {
		slug: "pikachu",
		name: "Pikachu",
		pokedexNumber: 25,
		imageUrl: searchResult.imageUrl,
		types: searchResult.types,
	},
	evolutions: [evolution],
	matchups: {
		weak: ["Sol"],
		resist: ["Électrik", "Vol", "Acier"],
		neutral: [
			"Normal",
			"Feu",
			"Eau",
			"Plante",
			"Glace",
			"Combat",
			"Poison",
			"Psy",
			"Insecte",
			"Roche",
			"Spectre",
			"Dragon",
			"Ténèbres",
			"Fée",
		],
	},
	stats: pokemonDetails.stats,
};

const persistedPokemon: PersistedPokemon = {
	slug: "pikachu",
	pokedexNumber: 25,
	nameFr: "Pikachu",
	nameEn: "pikachu",
	imageUrl: searchResult.imageUrl,
	types: ["electric"],
	evolutions: [
		{
			slug: "pikachu",
			nameFr: "Pikachu",
			nameEn: "pikachu",
			imageUrl: searchResult.imageUrl,
			types: ["electric"],
			stage: 1,
			parentSlug: null,
		},
	],
	matchups: {
		weak: ["ground"],
		resist: ["electric", "flying", "steel"],
		neutral: [
			"normal",
			"fire",
			"water",
			"grass",
			"ice",
			"fighting",
			"poison",
			"psychic",
			"bug",
			"rock",
			"ghost",
			"dragon",
			"dark",
			"fairy",
		],
	},
	stats: pokemonDetails.stats,
};

const providerDouble = {
	searchPokemon: mock(async () => null),
	fetchPokemon: mock(async () => persistedPokemon),
};

function createStoreDouble() {
	return {
		search: mock(async () => []),
		findBySlug: mock(async () => null),
		save: mock(async () => undefined),
		recordView: mock(async () => false),
		getLeaderboard: mock(async () => []),
	};
}

function createConnectionRefusedError() {
	return Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:5432"), {
		code: "ECONNREFUSED",
	});
}

describe("createPokemonService", () => {
	test("returns DB result first", async () => {
		const provider = {
			searchPokemon: mock(async () => null),
			fetchPokemon: mock(async () => persistedPokemon),
		};
		const store = createStoreDouble();
		store.search = mock(async () => [searchResult]);
		store.findBySlug = mock(async () => pokemonDetails);
		const service = createPokemonService(store, provider);

		await expect(service.getPokemonBySlug("pikachu")).resolves.toEqual(
			pokemonDetails,
		);
		expect(provider.fetchPokemon).not.toHaveBeenCalled();
	});

	test("falls back to provider and persists result", async () => {
		const provider = {
			searchPokemon: mock(async () => null),
			fetchPokemon: mock(async () => persistedPokemon),
		};
		const store = createStoreDouble();
		store.findBySlug = mock()
			.mockResolvedValueOnce(null)
			.mockResolvedValueOnce(pokemonDetails);
		const service = createPokemonService(store, provider);

		await expect(service.getPokemonBySlug("pikachu")).resolves.toEqual(
			pokemonDetails,
		);
		expect(store.save).toHaveBeenCalledWith(persistedPokemon);
	});

	test("raises NOT_FOUND when provider has no match", async () => {
		const service = createPokemonService(
			{
				...createStoreDouble(),
			},
			{
				searchPokemon: mock(async () => null),
				fetchPokemon: mock(async () => null),
			},
		);

		await expect(service.getPokemonBySlug("missing")).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
	});

	test("raises UPSTREAM_ERROR when provider throws", async () => {
		const service = createPokemonService(
			{
				...createStoreDouble(),
			},
			{
				searchPokemon: mock(async () => null),
				fetchPokemon: mock(async () => {
					throw new Error("boom");
				}),
			},
		);

		await expect(service.getPokemonBySlug("pikachu")).rejects.toMatchObject({
			code: "UPSTREAM_ERROR",
		});
	});

	test("falls back to provider search when DB is unavailable", async () => {
		const service = createPokemonService(
			{
				...createStoreDouble(),
				search: mock(async () => {
					throw createConnectionRefusedError();
				}),
			},
			{
				searchPokemon: mock(async () => searchResult),
				fetchPokemon: mock(async () => persistedPokemon),
			},
		);

		await expect(service.searchPokemon("pikachu")).resolves.toEqual([
			searchResult,
		]);
	});

	test("returns provider details when cache DB is unavailable", async () => {
		const service = createPokemonService(
			{
				...createStoreDouble(),
				findBySlug: mock(async () => {
					throw createConnectionRefusedError();
				}),
				save: mock(async () => {
					throw createConnectionRefusedError();
				}),
			},
			{
				searchPokemon: mock(async () => null),
				fetchPokemon: mock(async () => persistedPokemon),
			},
		);

		await expect(service.getPokemonBySlug("pikachu")).resolves.toEqual(
			remotePokemonDetails,
		);
	});

	test("returns provider details when the Pokemon relation is missing", async () => {
		const missingRelationError = Object.assign(
			new Error('relation "pokemon" does not exist'),
			{ code: "42P01" },
		);
		const service = createPokemonService(
			{
				...createStoreDouble(),
				findBySlug: mock(async () => {
					throw missingRelationError;
				}),
			},
			{
				searchPokemon: mock(async () => null),
				fetchPokemon: mock(async () => persistedPokemon),
			},
		);

		await expect(service.getPokemonBySlug("pikachu")).resolves.toEqual(
			remotePokemonDetails,
		);
	});

	test("returns provider details when DB becomes unavailable after caching", async () => {
		const service = createPokemonService(
			{
				...createStoreDouble(),
				findBySlug: mock()
					.mockResolvedValueOnce(null)
					.mockRejectedValueOnce(createConnectionRefusedError()),
			},
			{
				searchPokemon: mock(async () => null),
				fetchPokemon: mock(async () => persistedPokemon),
			},
		);

		await expect(service.getPokemonBySlug("pikachu")).resolves.toEqual(
			remotePokemonDetails,
		);
	});

	test("records a normalized Pokemon detail view", async () => {
		const store = createStoreDouble();
		store.recordView = mock(async () => true);
		const service = createPokemonService(store, providerDouble);

		await expect(service.recordPokemonView(" Pikachu ")).resolves.toEqual({
			recorded: true,
		});
		expect(store.recordView).toHaveBeenCalledWith("pikachu");
	});

	test("does not fail the page when recording is unavailable", async () => {
		const store = createStoreDouble();
		store.recordView = mock(async () => {
			throw createConnectionRefusedError();
		});
		const service = createPokemonService(store, providerDouble);

		await expect(service.recordPokemonView("pikachu")).resolves.toEqual({
			recorded: false,
		});
	});

	test("returns the top five leaderboard entries", async () => {
		const store = createStoreDouble();
		store.getLeaderboard = mock(async () => [
			{ ...searchResult, viewCount: 12 },
		]);
		const service = createPokemonService(store, providerDouble);

		await expect(service.getPokemonLeaderboard()).resolves.toEqual([
			{ ...searchResult, viewCount: 12 },
		]);
		expect(store.getLeaderboard).toHaveBeenCalledWith(5);
	});

	test("returns an empty leaderboard when no Pokemon views have been recorded", async () => {
		const service = createPokemonService(createStoreDouble(), providerDouble);

		await expect(service.getPokemonLeaderboard()).resolves.toEqual([]);
	});

	test("raises SERVICE_UNAVAILABLE when the leaderboard store read fails", async () => {
		const store = createStoreDouble();
		store.getLeaderboard = mock(async () => {
			throw createConnectionRefusedError();
		});
		const service = createPokemonService(store, providerDouble);

		await expect(service.getPokemonLeaderboard()).rejects.toMatchObject({
			code: "SERVICE_UNAVAILABLE",
			status: 503,
			message: "Le classement Pokémon est temporairement indisponible.",
		});
	});
});
