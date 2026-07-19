import type { db as defaultDb } from "@pokemon-finder/db";
import {
	pokemon,
	pokemonEvolutions,
	pokemonSearchStats,
	pokemonStats,
	pokemonTypeMatchups,
} from "@pokemon-finder/db/schema";
import { asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";

import type {
	PersistedPokemon,
	PokemonDetails,
	PokemonLeaderboardEntry,
	PokemonSearchResult,
	PokemonTypeKey,
} from "./models";
import { toPokemonSearchResult } from "./pokeapi";
import { getAllPokemonTypes, getFrenchTypeLabel } from "./type-chart";

type Database = typeof defaultDb;

type PersistedPokemonRow = typeof pokemon.$inferSelect;

function toLocalizedTypes(types: PokemonTypeKey[]) {
	return types.map((type) => ({
		key: type,
		label: getFrenchTypeLabel(type),
	}));
}

function toPokemonIdentity(record: PersistedPokemonRow) {
	const types = [record.primaryType, record.secondaryType]
		.filter((value): value is PokemonTypeKey => Boolean(value))
		.map((value) => value as PokemonTypeKey);

	return {
		slug: record.slug,
		name: record.nameFr || record.nameEn,
		pokedexNumber: record.pokedexNumber,
		imageUrl: record.imageUrl,
		types: toLocalizedTypes(types),
		formKind: record.formKind,
	};
}

export function createPokemonStore(database: Database) {
	return {
		async search(query: string): Promise<PokemonSearchResult[]> {
			const likeQuery = `%${query}%`;
			const records = await database
				.select()
				.from(pokemon)
				.where(
					or(
						ilike(pokemon.slug, likeQuery),
						ilike(pokemon.nameFr, likeQuery),
						ilike(pokemon.nameEn, likeQuery),
					),
				)
				.limit(6);

			return records.map((record) =>
				toPokemonSearchResult({
					slug: record.slug,
					nameFr: record.nameFr,
					nameEn: record.nameEn,
					imageUrl: record.imageUrl,
					types: [record.primaryType, record.secondaryType].filter(
						(value): value is PokemonTypeKey => Boolean(value),
					) as PokemonTypeKey[],
					formKind: record.formKind,
				}),
			);
		},

		async findBySlug(slug: string): Promise<PokemonDetails | null> {
			const [record] = await database
				.select()
				.from(pokemon)
				.where(eq(pokemon.slug, slug))
				.limit(1);

			if (!record) {
				return null;
			}

			const [statsRecord] = await database
				.select()
				.from(pokemonStats)
				.where(eq(pokemonStats.pokemonId, record.id))
				.limit(1);

			if (!statsRecord) {
				return null;
			}

			const matchupRecords = await database
				.select()
				.from(pokemonTypeMatchups)
				.where(eq(pokemonTypeMatchups.pokemonId, record.id));

			if (matchupRecords.length !== getAllPokemonTypes().length) {
				return null;
			}

			const evolutionLinks = await database
				.select()
				.from(pokemonEvolutions)
				.where(eq(pokemonEvolutions.fromPokemonId, record.id))
				.orderBy(pokemonEvolutions.orderIndex);

			if (evolutionLinks.length === 0) {
				return null;
			}

			if (
				evolutionLinks.some(
					(link) =>
						link.stage === null ||
						(link.stage > 1 && link.parentPokemonId === null),
				)
			) {
				return null;
			}

			const evolutionIds = [
				...new Set(
					evolutionLinks.flatMap((link) => [
						link.toPokemonId,
						...(link.parentPokemonId === null ? [] : [link.parentPokemonId]),
					]),
				),
			];
			const evolutionRecords = await database
				.select()
				.from(pokemon)
				.where(inArray(pokemon.id, evolutionIds));
			const evolutionById = new Map(
				evolutionRecords.map((item) => [item.id, item]),
			);
			const evolutions: PokemonDetails["evolutions"] = [];

			for (const link of evolutionLinks) {
				const item = evolutionById.get(link.toPokemonId);

				if (!item || link.stage === null) {
					return null;
				}

				if (item.formKind !== "standard") {
					continue;
				}

				const parent =
					link.parentPokemonId === null
						? null
						: evolutionById.get(link.parentPokemonId);

				if (link.parentPokemonId !== null && !parent) {
					return null;
				}

				evolutions.push({
					slug: item.slug,
					name: item.nameFr || item.nameEn,
					imageUrl: item.imageUrl,
					types: toLocalizedTypes(
						[item.primaryType, item.secondaryType].filter(
							(value): value is PokemonTypeKey => Boolean(value),
						) as PokemonTypeKey[],
					),
					formKind: item.formKind,
					stage: link.stage,
					parentSlug: parent?.slug ?? null,
				});
			}

			return {
				identity: toPokemonIdentity(record),
				evolutions,
				matchups: {
					weak: matchupRecords
						.filter((entry) => entry.effectiveness === "weak")
						.map((entry) =>
							getFrenchTypeLabel(entry.targetType as PokemonTypeKey),
						),
					resist: matchupRecords
						.filter((entry) => entry.effectiveness === "resist")
						.map((entry) =>
							getFrenchTypeLabel(entry.targetType as PokemonTypeKey),
						),
					neutral: matchupRecords
						.filter((entry) => entry.effectiveness === "neutral")
						.map((entry) =>
							getFrenchTypeLabel(entry.targetType as PokemonTypeKey),
						),
				},
				stats: {
					hp: statsRecord.hp,
					attack: statsRecord.attack,
					defense: statsRecord.defense,
					specialAttack: statsRecord.specialAttack,
					specialDefense: statsRecord.specialDefense,
					speed: statsRecord.speed,
				},
			};
		},

		async save(payload: PersistedPokemon) {
			const primaryType = payload.types[0];

			if (!primaryType) {
				throw new Error("Pokemon must have a primary type");
			}

			await database.transaction(async (tx) => {
				await tx
					.insert(pokemon)
					.values({
						pokedexNumber: payload.pokedexNumber,
						slug: payload.slug,
						nameFr: payload.nameFr,
						nameEn: payload.nameEn,
						imageUrl: payload.imageUrl,
						primaryType,
						secondaryType: payload.types[1] ?? null,
						formKind: payload.formKind,
						updatedAt: sql`now()`,
					})
					.onConflictDoUpdate({
						target: pokemon.slug,
						set: {
							pokedexNumber: payload.pokedexNumber,
							nameFr: payload.nameFr,
							nameEn: payload.nameEn,
							imageUrl: payload.imageUrl,
							primaryType,
							secondaryType: payload.types[1] ?? null,
							formKind: payload.formKind,
							updatedAt: sql`now()`,
						},
					});

				const [mainPokemon] = await tx
					.select()
					.from(pokemon)
					.where(eq(pokemon.slug, payload.slug))
					.limit(1);

				if (!mainPokemon) {
					throw new Error("Failed to persist pokemon");
				}

				await tx
					.insert(pokemonStats)
					.values({
						pokemonId: mainPokemon.id,
						...payload.stats,
					})
					.onConflictDoUpdate({
						target: pokemonStats.pokemonId,
						set: payload.stats,
					});

				await tx
					.delete(pokemonTypeMatchups)
					.where(eq(pokemonTypeMatchups.pokemonId, mainPokemon.id));
				await tx.insert(pokemonTypeMatchups).values([
					...payload.matchups.weak.map((type) => ({
						pokemonId: mainPokemon.id,
						targetType: type,
						effectiveness: "weak" as const,
					})),
					...payload.matchups.resist.map((type) => ({
						pokemonId: mainPokemon.id,
						targetType: type,
						effectiveness: "resist" as const,
					})),
					...payload.matchups.neutral.map((type) => ({
						pokemonId: mainPokemon.id,
						targetType: type,
						effectiveness: "neutral" as const,
					})),
				]);

				for (const evolution of payload.evolutions) {
					const evolutionPrimaryType = evolution.types[0];

					if (!evolutionPrimaryType) {
						throw new Error("Evolution must have a primary type");
					}

					await tx
						.insert(pokemon)
						.values({
							pokedexNumber: 0,
							slug: evolution.slug,
							nameFr: evolution.nameFr,
							nameEn: evolution.nameEn,
							imageUrl: evolution.imageUrl,
							primaryType: evolutionPrimaryType,
							secondaryType: evolution.types[1] ?? null,
							formKind: evolution.formKind,
							updatedAt: sql`now()`,
						})
						.onConflictDoUpdate({
							target: pokemon.slug,
							set: {
								nameFr: evolution.nameFr,
								nameEn: evolution.nameEn,
								imageUrl: evolution.imageUrl,
								primaryType: evolutionPrimaryType,
								secondaryType: evolution.types[1] ?? null,
								formKind: evolution.formKind,
								updatedAt: sql`now()`,
							},
						});
				}

				const evolutionRecords = await tx
					.select()
					.from(pokemon)
					.where(
						or(
							eq(pokemon.slug, payload.slug),
							inArray(
								pokemon.slug,
								payload.evolutions.map((evolution) => evolution.slug),
							),
						),
					);
				const evolutionBySlug = new Map(
					evolutionRecords.map((entry) => [entry.slug, entry]),
				);

				await tx
					.delete(pokemonEvolutions)
					.where(eq(pokemonEvolutions.fromPokemonId, mainPokemon.id));

				const evolutionLinks = payload.evolutions
					.map((evolution, index) => {
						const target = evolutionBySlug.get(evolution.slug);

						if (!target) {
							return null;
						}

						const parent =
							evolution.parentSlug === null
								? null
								: evolutionBySlug.get(evolution.parentSlug);

						if (evolution.parentSlug !== null && !parent) {
							throw new Error(
								`Missing evolution parent: ${evolution.parentSlug}`,
							);
						}

						return {
							fromPokemonId: mainPokemon.id,
							toPokemonId: target.id,
							orderIndex: index,
							stage: evolution.stage,
							parentPokemonId: parent?.id ?? null,
						};
					})
					.filter((entry): entry is NonNullable<typeof entry> =>
						Boolean(entry),
					);

				if (evolutionLinks.length > 0) {
					await tx.insert(pokemonEvolutions).values(evolutionLinks);
				}
			});
		},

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
	};
}
