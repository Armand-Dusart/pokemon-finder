import { Card } from "@heroui/react";
import type { PokemonStats } from "@pokemon-finder/api/pokemon/models";

import { getPokemonInsights } from "../editorial-insights";
import PokemonFormBadge from "../pokemon-form-badge";
import PokemonTypeChip from "../pokemon-type-chip";
import type { PokemonIdentity } from "../types";

type Matchups = {
	weak: string[];
	resist: string[];
	neutral: string[];
};

type Props = {
	identity: PokemonIdentity;
	stats: PokemonStats;
	matchups: Matchups;
};

export default function PokemonHero({ identity, stats, matchups }: Props) {
	const insights = getPokemonInsights(stats, matchups);
	const dominant = insights.dominantStat;

	return (
		<Card className="overflow-hidden rounded-[2rem] border-[3px] border-black bg-card text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
			<Card.Content className="grid min-w-0 gap-6 p-5 sm:p-7 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-stretch">
				<div className="mx-auto flex aspect-square w-full max-w-[260px] items-center justify-center rounded-[2rem] border-[3px] border-black bg-linear-to-br from-white via-warning/25 to-secondary/25 p-2 lg:h-full lg:w-auto lg:max-w-none">
					<img
						alt={identity.name}
						className="max-h-full max-w-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)]"
						src={identity.imageUrl}
					/>
				</div>

				<div className="min-w-0 lg:flex lg:flex-col">
					<p className="font-black text-muted-foreground text-xs uppercase tracking-[0.18em]">
						Pokédex n° {identity.pokedexNumber.toString().padStart(4, "0")}
					</p>
					<div className="mt-2 flex flex-wrap items-center gap-3">
						<h1 className="text-balance font-black text-5xl uppercase leading-none tracking-[-0.04em] sm:text-6xl">
							{identity.name}
						</h1>
						<PokemonFormBadge formKind={identity.formKind} />
					</div>
					<div className="mt-4 flex flex-wrap gap-2">
						{identity.types.map((type) => (
							<PokemonTypeChip key={type.key} type={type} />
						))}
					</div>
					<p className="mt-5 max-w-2xl font-semibold text-base text-muted-foreground leading-7">
						Son meilleur score est en {dominant.label.toLowerCase()} :{" "}
						{dominant.value} points, un niveau {dominant.level}.
					</p>

					<section
						aria-labelledby="quick-look-title"
						className="mt-7 lg:mt-auto lg:pt-7"
					>
						<h2
							id="quick-look-title"
							className="font-black text-lg uppercase tracking-[0.08em]"
						>
							En un coup d’œil
						</h2>
						<div className="mt-3 grid gap-3 sm:grid-cols-2">
							<div className="rounded-[1.35rem] border-[3px] border-black bg-secondary p-4 text-secondary-foreground">
								<p className="font-black text-xs uppercase tracking-[0.08em]">
									Point fort
								</p>
								<p className="mt-2 font-black text-xl">{dominant.label}</p>
								<p className="font-semibold text-sm">
									{dominant.value} · {dominant.level}
								</p>
							</div>
							<div className="rounded-[1.35rem] border-[3px] border-black bg-white p-4">
								<p className="font-black text-muted-foreground text-xs uppercase tracking-[0.08em]">
									Profil général
								</p>
								<p className="mt-2 font-black text-2xl">{insights.total}</p>
								<p className="font-semibold text-muted-foreground text-sm">
									points de base au total
								</p>
							</div>
						</div>
					</section>
				</div>
			</Card.Content>
		</Card>
	);
}
