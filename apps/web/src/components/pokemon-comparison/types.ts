import type {
	PokemonDetails,
	PokemonStats,
} from "@pokemon-finder/api/pokemon/models";

export type ComparedPokemon = PokemonDetails;

export const COMPARISON_STAT_LABELS: Array<[keyof PokemonStats, string]> = [
	["hp", "HP"],
	["attack", "Attaque"],
	["defense", "Defense"],
	["specialAttack", "Attaque Speciale"],
	["specialDefense", "Defense Speciale"],
	["speed", "Vitesse"],
];
