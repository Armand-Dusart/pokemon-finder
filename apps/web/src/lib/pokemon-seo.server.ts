import {
	fetchPokemonSeoIdentity,
	type PokemonSeoIdentity,
} from "@pokemon-finder/api/pokemon/pokeapi";
import { cache } from "react";

export const getPokemonSeoIdentity = cache(
	async (slug: string): Promise<PokemonSeoIdentity | null> =>
		fetchPokemonSeoIdentity(slug),
);
