import { Card } from "@heroui/react";
import type { PokemonStats as PokemonStatsValue } from "@pokemon-finder/api/pokemon/models";

import { getPokemonInsights } from "../editorial-insights";

type Props = {
	stats: PokemonStatsValue;
};

const EMPTY_MATCHUPS = { weak: [], resist: [], neutral: [] };

export default function PokemonStats({ stats }: Props) {
	const insights = getPokemonInsights(stats, EMPTY_MATCHUPS);

	return (
		<Card className="rounded-[2rem] border-[3px] border-black bg-card text-card-foreground shadow-[0_8px_0_0_rgb(0_0_0)]">
			<Card.Header>
				<h2 className="font-black text-xl uppercase tracking-[0.08em]">
					Statistiques
				</h2>
				<Card.Description>
					Les valeurs exactes, accompagnées d’un niveau simple pour les situer
					rapidement.
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<div className="mb-5 flex flex-col gap-3 rounded-[1.4rem] border-[3px] border-black bg-secondary p-4 text-secondary-foreground sm:flex-row sm:items-center sm:justify-between">
					<p className="font-bold">
						<strong className="font-black uppercase">Point fort :</strong>{" "}
						{insights.dominantStat.label} ({insights.dominantStat.value})
					</p>
					<p className="shrink-0 font-black text-sm uppercase">
						Total : {insights.total}
					</p>
				</div>

				<ul className="overflow-hidden rounded-[1.5rem] border-[3px] border-black bg-white">
					{insights.stats.map(({ key, label, value, level }) => (
						<li
							key={key}
							className="grid gap-3 border-black border-b-[3px] p-4 last:border-b-0 sm:grid-cols-[170px_1fr_110px] sm:items-center"
						>
							<div className="flex items-baseline justify-between gap-3 sm:block">
								<h3 className="font-black uppercase tracking-[0.04em]">
									{label}
								</h3>
								<p className="font-black text-2xl sm:mt-1">{value}</p>
							</div>
							<div
								aria-label={`${label} : ${value} sur 255`}
								className="h-4 overflow-hidden rounded-full border-[3px] border-black bg-muted"
								role="img"
							>
								<div
									className="h-full bg-linear-to-r from-secondary via-primary to-warning"
									style={{ width: `${Math.min((value / 255) * 100, 100)}%` }}
								/>
							</div>
							<p
								className={`font-black text-muted-foreground text-xs uppercase tracking-[0.08em] sm:text-right ${
									level === "excellent" ? "stat-level--excellent" : ""
								}`}
							>
								{level}
							</p>
						</li>
					))}
				</ul>
			</Card.Content>
		</Card>
	);
}
