import type { PokemonDetails } from "@pokemon-finder/api/pokemon/models";

export type PokemonPageData = PokemonDetails;
export type PokemonIdentity = PokemonDetails["identity"];
export type PokemonEvolution = PokemonDetails["evolutions"][number];
export type { PokemonVariant } from "@pokemon-finder/api/pokemon/models";
