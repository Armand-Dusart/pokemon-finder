import Link from "next/link";

import ComparePokemonButton from "@/components/compare-pokemon-button";

import PokemonFormBadge from "../../../pokemon-form-badge";
import PokemonTypeChip from "../../../pokemon-type-chip";
import type { PokemonEvolution } from "../../../types";

type Props = {
	evolution: PokemonEvolution;
	isCurrentPokemon: boolean;
};

export default function EvolutionBranchCard({
	evolution,
	isCurrentPokemon,
}: Props) {
	const cardClassName = `flex h-full min-w-0 items-center gap-3 rounded-[1.35rem] border-[3px] border-black p-3 shadow-[0_3px_0_0_rgb(0_0_0)] ${
		isCurrentPokemon
			? "bg-linear-to-r from-warning via-white to-warning/45"
			: "bg-white"
	}`;

	const content = (
		<>
			<div className="flex size-16 shrink-0 items-center justify-center rounded-[1rem] border-[3px] border-black bg-white p-1.5">
				<img
					alt=""
					className="h-full w-full object-contain"
					src={evolution.imageUrl}
				/>
			</div>

			<div className="min-w-0 flex-1">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex min-w-0 flex-wrap items-center gap-2">
						<p className="truncate font-black text-base uppercase tracking-[0.04em] sm:text-lg">
							{evolution.name}
						</p>
						<PokemonFormBadge formKind={evolution.formKind} />
					</div>
					{isCurrentPokemon ? (
						<span className="shrink-0 rounded-full border-[3px] border-black bg-secondary px-2.5 py-1 font-black text-[0.65rem] text-secondary-foreground uppercase tracking-[0.1em] shadow-[0_3px_0_0_rgb(0_0_0)]">
							Actuel
						</span>
					) : null}
				</div>
				<div className="mt-2 flex flex-wrap gap-1.5">
					{evolution.types.map((type) => (
						<PokemonTypeChip
							key={`${evolution.slug}-${type.key}`}
							className="px-2.5 py-0.5 tracking-[0.1em]"
							type={type}
						/>
					))}
				</div>
			</div>
		</>
	);

	if (isCurrentPokemon) {
		return (
			<Link
				aria-current="page"
				className={`${cardClassName} transition-colors transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none`}
				href={`/pokemon/${evolution.slug}`}
			>
				{content}
			</Link>
		);
	}

	return (
		<div className="group relative h-full transition-transform focus-within:-translate-y-0.5 hover:-translate-y-0.5 motion-reduce:transition-none">
			<Link
				className={`${cardClassName} pr-16 transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 group-hover:bg-warning/20 motion-reduce:transition-none`}
				href={`/pokemon/${evolution.slug}`}
			>
				{content}
			</Link>
			<ComparePokemonButton
				className="absolute top-3 right-3 z-10"
				targetName={evolution.name}
				targetSlug={evolution.slug}
			/>
		</div>
	);
}
