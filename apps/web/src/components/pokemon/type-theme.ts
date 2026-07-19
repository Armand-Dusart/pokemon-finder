import type { PokemonType } from "@pokemon-finder/api/pokemon/models";
import { getTypeKeyFromFrenchLabel } from "@pokemon-finder/api/pokemon/type-chart";

export const TYPE_THEME: Record<PokemonType["key"], string> = {
	normal:
		"border-stone-300 bg-stone-100 text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100",
	fire: "border-orange-300 bg-orange-100 text-orange-900 dark:border-orange-700 dark:bg-orange-950 dark:text-orange-100",
	water:
		"border-sky-300 bg-sky-100 text-sky-900 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-100",
	electric:
		"border-yellow-300 bg-yellow-100 text-yellow-900 dark:border-yellow-700 dark:bg-yellow-950 dark:text-yellow-100",
	grass:
		"border-lime-300 bg-lime-100 text-lime-900 dark:border-lime-700 dark:bg-lime-950 dark:text-lime-100",
	ice: "border-cyan-300 bg-cyan-100 text-cyan-900 dark:border-cyan-700 dark:bg-cyan-950 dark:text-cyan-100",
	fighting:
		"border-red-300 bg-red-100 text-red-900 dark:border-red-700 dark:bg-red-950 dark:text-red-100",
	poison:
		"border-fuchsia-300 bg-fuchsia-100 text-fuchsia-900 dark:border-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-100",
	ground:
		"border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100",
	flying:
		"border-indigo-300 bg-indigo-100 text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-100",
	psychic:
		"border-pink-300 bg-pink-100 text-pink-900 dark:border-pink-700 dark:bg-pink-950 dark:text-pink-100",
	bug: "border-green-300 bg-green-100 text-green-900 dark:border-green-700 dark:bg-green-950 dark:text-green-100",
	rock: "border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100",
	ghost:
		"border-violet-300 bg-violet-100 text-violet-900 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-100",
	dragon:
		"border-purple-300 bg-purple-100 text-purple-900 dark:border-purple-700 dark:bg-purple-950 dark:text-purple-100",
	dark: "border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100",
	steel:
		"border-neutral-300 bg-neutral-100 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100",
	fairy:
		"border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-100",
};

export function getTypeTheme(type: PokemonType["key"] | string) {
	const typeKey =
		type in TYPE_THEME
			? (type as PokemonType["key"])
			: getTypeKeyFromFrenchLabel(type);

	return typeKey ? TYPE_THEME[typeKey] : TYPE_THEME.normal;
}
