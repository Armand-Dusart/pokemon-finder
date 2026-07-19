import { Card } from "@heroui/react";

import type { PokemonEvolution } from "../types";
import EvolutionBranchCard from "./components/evolution-branch-card";

type Props = {
	currentSlug: string;
	evolutions: PokemonEvolution[];
};

export default function PokemonEvolutions({ currentSlug, evolutions }: Props) {
	const evolutionsByStage = new Map<number, PokemonEvolution[]>();

	for (const evolution of evolutions) {
		const stageEvolutions = evolutionsByStage.get(evolution.stage) ?? [];
		stageEvolutions.push(evolution);
		evolutionsByStage.set(evolution.stage, stageEvolutions);
	}

	const stages = [...evolutionsByStage.entries()].sort(
		([stageA], [stageB]) => stageA - stageB,
	);

	return (
		<Card className="w-full min-w-0 max-w-[calc(100vw-2rem)] overflow-hidden rounded-[2rem] border-[3px] border-black bg-card/95 text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
			<Card.Header>
				<h2 className="font-black text-xl uppercase tracking-[0.08em]">
					Évolutions
				</h2>
				<Card.Description>
					Suis la progression d’un coup d’œil et ouvre directement chaque étape.
				</Card.Description>
			</Card.Header>
			<Card.Content className="min-w-0">
				<div className="relative pt-1 pb-2">
					<div
						aria-hidden="true"
						className="absolute top-5 bottom-5 left-[1.2rem] w-[3px] -translate-x-1/2 bg-black sm:left-6"
						data-slot="evolution-rail"
					/>
					<ol className="relative space-y-5">
						{stages.map(([stage, stageEvolutions]) => (
							<li
								className="grid grid-cols-[2.4rem_minmax(0,1fr)] gap-3 sm:grid-cols-[3rem_minmax(0,1fr)]"
								data-evolution-stage={stage}
								key={stage}
							>
								<div
									aria-hidden="true"
									className="relative z-10 grid size-10 place-items-center rounded-full border-[3px] border-black bg-warning font-black shadow-[0_3px_0_0_rgb(0_0_0)] sm:size-12"
								>
									{stage}
								</div>
								<div className="min-w-0">
									<h3 className="mb-2 font-black text-muted-foreground text-xs uppercase tracking-[0.16em]">
										Étape {stage}
									</h3>
									<ul
										className={
											stageEvolutions.length > 1
												? "grid gap-3 lg:grid-cols-2"
												: "grid gap-3"
										}
									>
										{stageEvolutions.map((evolution) => (
											<li
												data-evolution-branch={evolution.slug}
												key={evolution.slug}
											>
												<EvolutionBranchCard
													evolution={evolution}
													isCurrentPokemon={evolution.slug === currentSlug}
												/>
											</li>
										))}
									</ul>
								</div>
							</li>
						))}
					</ol>
				</div>
			</Card.Content>
		</Card>
	);
}
