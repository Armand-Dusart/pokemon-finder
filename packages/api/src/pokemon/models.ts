import { z } from "zod";

export const pokemonTypeKeySchema = z.enum([
	"normal",
	"fire",
	"water",
	"electric",
	"grass",
	"ice",
	"fighting",
	"poison",
	"ground",
	"flying",
	"psychic",
	"bug",
	"rock",
	"ghost",
	"dragon",
	"dark",
	"steel",
	"fairy",
]);

export const pokemonTypeSchema = z.object({
	key: pokemonTypeKeySchema,
	label: z.string(),
});

export const pokemonFormKindSchema = z.enum(["standard", "mega", "primal"]);

export const pokemonSearchResultSchema = z.object({
	slug: z.string(),
	name: z.string(),
	imageUrl: z.url(),
	types: z.array(pokemonTypeSchema).min(1),
	formKind: pokemonFormKindSchema,
});

export const pokemonVariantSchema = pokemonSearchResultSchema.extend({
	formLabel: z.string(),
	isDefault: z.boolean(),
});

export const pokemonEvolutionSchema = pokemonSearchResultSchema.extend({
	stage: z.number().int().positive(),
	parentSlug: z.string().nullable(),
});

export const pokemonLeaderboardEntrySchema = pokemonSearchResultSchema.extend({
	viewCount: z.number().int().nonnegative(),
});

export const pokemonStatsSchema = z.object({
	hp: z.number().int().nonnegative(),
	attack: z.number().int().nonnegative(),
	defense: z.number().int().nonnegative(),
	specialAttack: z.number().int().nonnegative(),
	specialDefense: z.number().int().nonnegative(),
	speed: z.number().int().nonnegative(),
});

export const pokemonIdentitySchema = z.object({
	slug: z.string(),
	name: z.string(),
	pokedexNumber: z.number().int().positive(),
	imageUrl: z.url(),
	types: z.array(pokemonTypeSchema).min(1).max(2),
	formKind: pokemonFormKindSchema,
});

export const pokemonDetailsSchema = z.object({
	identity: pokemonIdentitySchema,
	evolutions: z.array(pokemonEvolutionSchema),
	matchups: z.object({
		weak: z.array(z.string()),
		resist: z.array(z.string()),
		neutral: z.array(z.string()),
	}),
	stats: pokemonStatsSchema,
});

export const persistedPokemonSchema = z.object({
	slug: z.string(),
	pokedexNumber: z.number().int().positive(),
	nameFr: z.string(),
	nameEn: z.string(),
	imageUrl: z.url(),
	types: z.array(pokemonTypeKeySchema).min(1).max(2),
	formKind: pokemonFormKindSchema,
	stats: pokemonStatsSchema,
	evolutions: z.array(
		z.object({
			slug: z.string(),
			nameFr: z.string(),
			nameEn: z.string(),
			imageUrl: z.url(),
			types: z.array(pokemonTypeKeySchema).min(1).max(2),
			formKind: pokemonFormKindSchema,
			stage: z.number().int().positive(),
			parentSlug: z.string().nullable(),
		}),
	),
	matchups: z.object({
		weak: z.array(pokemonTypeKeySchema),
		resist: z.array(pokemonTypeKeySchema),
		neutral: z.array(pokemonTypeKeySchema),
	}),
});

export type PokemonTypeKey = z.infer<typeof pokemonTypeKeySchema>;
export type PokemonType = z.infer<typeof pokemonTypeSchema>;
export type PokemonFormKind = z.infer<typeof pokemonFormKindSchema>;
export type PokemonSearchResult = z.infer<typeof pokemonSearchResultSchema>;
export type PokemonVariant = z.infer<typeof pokemonVariantSchema>;
export type PokemonEvolution = z.infer<typeof pokemonEvolutionSchema>;
export type PokemonLeaderboardEntry = z.infer<
	typeof pokemonLeaderboardEntrySchema
>;
export type PokemonStats = z.infer<typeof pokemonStatsSchema>;
export type PokemonIdentity = z.infer<typeof pokemonIdentitySchema>;
export type PokemonDetails = z.infer<typeof pokemonDetailsSchema>;
export type PersistedPokemon = z.infer<typeof persistedPokemonSchema>;
