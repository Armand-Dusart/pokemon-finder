import { ORPCError } from "@orpc/server";

import type {
	PersistedPokemon,
	PokemonDetails,
	PokemonLeaderboardEntry,
	PokemonSearchResult,
	PokemonTypeKey,
	PokemonVariant,
} from "./models";
import { toPokemonSearchResult } from "./pokeapi";
import { normalizePokemonSlug } from "./slug";
import { getFrenchTypeLabel } from "./type-chart";

type PokemonProvider = {
	searchPokemon(query: string): Promise<PokemonSearchResult | null>;
	fetchPokemon(slug: string): Promise<PersistedPokemon | null>;
	fetchPokemonVariants?(slug: string): Promise<PokemonVariant[]>;
};

type PokemonStore = {
	search(query: string): Promise<PokemonSearchResult[]>;
	findBySlug(slug: string): Promise<PokemonDetails | null>;
	save(
		payload: Awaited<
			ReturnType<PokemonProvider["fetchPokemon"]>
		> extends infer T
			? Exclude<T, null>
			: never,
	): Promise<void>;
	recordView(slug: string): Promise<boolean>;
	getLeaderboard(limit: number): Promise<PokemonLeaderboardEntry[]>;
};

const STORE_UNAVAILABLE = Symbol("STORE_UNAVAILABLE");

function toLocalizedTypes(types: PokemonTypeKey[]) {
	return types.map((type) => ({
		key: type,
		label: getFrenchTypeLabel(type),
	}));
}

function toPokemonDetails(payload: PersistedPokemon): PokemonDetails {
	return {
		identity: {
			slug: payload.slug,
			name: payload.nameFr || payload.nameEn,
			pokedexNumber: payload.pokedexNumber,
			imageUrl: payload.imageUrl,
			types: toLocalizedTypes(payload.types),
			formKind: payload.formKind,
		},
		evolutions: payload.evolutions.map((evolution) => ({
			...toPokemonSearchResult({
				slug: evolution.slug,
				nameFr: evolution.nameFr,
				nameEn: evolution.nameEn,
				imageUrl: evolution.imageUrl,
				types: evolution.types,
				formKind: evolution.formKind,
			}),
			stage: evolution.stage,
			parentSlug: evolution.parentSlug,
		})),
		matchups: {
			weak: payload.matchups.weak.map(getFrenchTypeLabel),
			resist: payload.matchups.resist.map(getFrenchTypeLabel),
			neutral: payload.matchups.neutral.map(getFrenchTypeLabel),
		},
		stats: payload.stats,
	};
}

async function runStoreOperation<T>(
	operation: () => Promise<T>,
): Promise<T | typeof STORE_UNAVAILABLE> {
	try {
		return await operation();
	} catch {
		return STORE_UNAVAILABLE;
	}
}

export function createPokemonService(
	store: PokemonStore,
	provider: PokemonProvider,
) {
	return {
		async searchPokemon(query: string) {
			const normalizedQuery = normalizePokemonSlug(query);

			if (!normalizedQuery) {
				return [];
			}

			const localResults = await runStoreOperation(() =>
				store.search(query.trim()),
			);

			if (localResults !== STORE_UNAVAILABLE && localResults.length > 0) {
				return localResults;
			}

			const remoteResult = await provider.searchPokemon(normalizedQuery);

			return remoteResult ? [remoteResult] : [];
		},

		async getPokemonBySlug(slug: string) {
			const normalizedSlug = normalizePokemonSlug(slug);
			const localPokemon = await runStoreOperation(() =>
				store.findBySlug(normalizedSlug),
			);

			if (localPokemon !== STORE_UNAVAILABLE && localPokemon) {
				return localPokemon;
			}

			let remotePokemon: Awaited<ReturnType<PokemonProvider["fetchPokemon"]>>;

			try {
				remotePokemon = await provider.fetchPokemon(normalizedSlug);
			} catch (error) {
				throw new ORPCError("UPSTREAM_ERROR", {
					status: 502,
					message: "Le service Pokémon distant est indisponible.",
					cause: error,
				});
			}

			if (!remotePokemon) {
				throw new ORPCError("NOT_FOUND", {
					status: 404,
					message: "Pokémon introuvable.",
				});
			}

			const storeSaveResult = await runStoreOperation(() =>
				store.save(remotePokemon),
			);

			if (storeSaveResult === STORE_UNAVAILABLE) {
				return toPokemonDetails(remotePokemon);
			}

			const persistedPokemon = await runStoreOperation(() =>
				store.findBySlug(remotePokemon.slug),
			);

			if (persistedPokemon === STORE_UNAVAILABLE) {
				return toPokemonDetails(remotePokemon);
			}

			if (!persistedPokemon) {
				throw new ORPCError("UPSTREAM_ERROR", {
					status: 500,
					message:
						"Le Pokémon a été récupéré mais n'a pas pu être mis en cache.",
				});
			}

			return persistedPokemon;
		},

		async getPokemonVariants(slug: string) {
			const normalizedSlug = normalizePokemonSlug(slug);

			if (!normalizedSlug || !provider.fetchPokemonVariants) {
				return [];
			}

			try {
				return await provider.fetchPokemonVariants(normalizedSlug);
			} catch {
				return [];
			}
		},

		async recordPokemonView(slug: string) {
			const normalizedSlug = normalizePokemonSlug(slug);
			if (!normalizedSlug) return { recorded: false };

			const result = await runStoreOperation(() =>
				store.recordView(normalizedSlug),
			);
			return { recorded: result === STORE_UNAVAILABLE ? false : result };
		},

		async getPokemonLeaderboard() {
			try {
				return await store.getLeaderboard(5);
			} catch (error) {
				throw new ORPCError("SERVICE_UNAVAILABLE", {
					status: 503,
					message: "Le classement Pokémon est temporairement indisponible.",
					cause: error,
				});
			}
		},
	};
}
