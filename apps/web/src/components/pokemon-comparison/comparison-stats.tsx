import { Card } from "@heroui/react";

import { getComparisonInsights } from "@/components/pokemon/editorial-insights";

import type { ComparedPokemon } from "./types";

type Props = {
	left: ComparedPokemon;
	right: ComparedPokemon;
};

export default function ComparisonStats({ left, right }: Props) {
	const insights = getComparisonInsights(left.stats, right.stats);

	return (
		<Card className="rounded-[2rem] border-[3px] border-black bg-card text-card-foreground shadow-[0_8px_0_0_rgb(0_0_0)]">
			<Card.Header>
				<h2 className="font-black text-xl uppercase tracking-[0.08em]">
					Statistiques face à face
				</h2>
				<Card.Description>
					La valeur la plus élevée est signalée sur chaque ligne ; une égalité
					reste une égalité.
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<div className="overflow-x-auto rounded-[1.5rem] border-[3px] border-black bg-white">
					<table className="w-full min-w-[620px] border-collapse">
						<caption className="sr-only">
							Comparaison des statistiques de {left.identity.name} et{" "}
							{right.identity.name}
						</caption>
						<thead>
							<tr className="border-black border-b-[3px] bg-warning/35 text-left">
								<th className="p-4 font-black text-sm uppercase" scope="col">
									Statistique
								</th>
								<th
									className="p-4 text-center font-black text-sm uppercase"
									scope="col"
								>
									{left.identity.name}
								</th>
								<th
									className="p-4 text-center font-black text-sm uppercase"
									scope="col"
								>
									{right.identity.name}
								</th>
							</tr>
						</thead>
						<tbody>
							{insights.stats.map((stat) => (
								<tr
									key={stat.key}
									className="border-black border-b-[3px] last:border-b-0"
								>
									<th
										className="p-4 text-left font-black text-sm uppercase"
										scope="row"
									>
										{stat.label}
									</th>
									<td
										className={
											stat.winner === "left" ? "bg-secondary/55 p-4" : "p-4"
										}
									>
										<div className="flex items-center justify-center gap-2 text-center">
											<span className="font-black text-2xl">
												{stat.leftValue}
											</span>
											{stat.winner === "left" ? (
												<span className="font-black text-xs uppercase">
													+{stat.absoluteDifference}
												</span>
											) : null}
										</div>
									</td>
									<td
										className={
											stat.winner === "right" ? "bg-primary/25 p-4" : "p-4"
										}
									>
										<div className="flex items-center justify-center gap-2 text-center">
											<span className="font-black text-2xl">
												{stat.rightValue}
											</span>
											{stat.winner === "right" ? (
												<span className="font-black text-xs uppercase">
													+{stat.absoluteDifference}
												</span>
											) : null}
											{stat.winner === "tie" ? (
												<span className="font-black text-xs uppercase">
													Égalité
												</span>
											) : null}
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</Card.Content>
		</Card>
	);
}
