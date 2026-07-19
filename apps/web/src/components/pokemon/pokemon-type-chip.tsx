import type { PokemonType } from "@pokemon-finder/api/pokemon/models";
import { cn } from "@pokemon-finder/ui/lib/utils";

import { getTypeTheme } from "./type-theme";

type Props = {
	type: PokemonType | string;
	className?: string;
};

export default function PokemonTypeChip({ type, className }: Props) {
	const label = typeof type === "string" ? type : type.label;
	const themeKey = typeof type === "string" ? type : type.key;

	return (
		<span
			className={cn(
				"inline-flex rounded-full border-[3px] border-black px-3 py-1 font-black text-xs uppercase shadow-[0_3px_0_0_rgb(0_0_0)]",
				getTypeTheme(themeKey),
				className,
			)}
		>
			{label}
		</span>
	);
}
