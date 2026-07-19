import type { PokemonFormKind } from "@pokemon-finder/api/pokemon/models";

type Props = {
	formKind: PokemonFormKind;
};

const FORM_LABELS = {
	mega: "Méga",
	primal: "Primo",
} as const;

export default function PokemonFormBadge({ formKind }: Props) {
	if (formKind === "standard") {
		return null;
	}

	return (
		<span
			className={
				formKind === "mega"
					? "inline-flex shrink-0 rounded-full border-[3px] border-black bg-primary px-2.5 py-1 font-black text-[0.65rem] text-primary-foreground uppercase tracking-[0.1em] shadow-[0_3px_0_0_rgb(0_0_0)]"
					: "inline-flex shrink-0 rounded-full border-[3px] border-black bg-warning px-2.5 py-1 font-black text-[0.65rem] text-warning-foreground uppercase tracking-[0.1em] shadow-[0_3px_0_0_rgb(0_0_0)]"
			}
		>
			{FORM_LABELS[formKind]}
		</span>
	);
}
