import { Card } from "@heroui/react";
import type { Route } from "next";
import Link from "next/link";
import { IconXmark } from "nucleo-arcade";

import ComparisonOpponentPicker from "@/app/compare/comparison-opponent-picker";
import { getComparisonInsights } from "@/components/pokemon/editorial-insights";
import PokemonFormBadge from "@/components/pokemon/pokemon-form-badge";
import PokemonTypeChip from "@/components/pokemon/pokemon-type-chip";

import type { ComparedPokemon } from "./types";

type Props = {
	left: ComparedPokemon;
	right?: ComparedPokemon;
};

function PokemonSummary({
	pokemon,
	total,
	isRemovable = false,
	removeHref,
}: {
	pokemon: ComparedPokemon;
	total: number;
	isRemovable?: boolean;
	removeHref?: Route;
}) {
	return (
		<section className="relative flex min-w-0 flex-col items-center text-center">
			{isRemovable && removeHref ? (
				<Link
					aria-label={`Retirer ${pokemon.identity.name}`}
					className="absolute top-0 right-0 inline-flex size-10 items-center justify-center rounded-xl border-[3px] border-black bg-white shadow-[0_3px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] focus-visible:outline-3 focus-visible:outline-offset-3 active:translate-y-[2px] active:shadow-[0_1px_0_0_rgb(0_0_0)] motion-reduce:transition-none"
					href={removeHref}
				>
					<IconXmark aria-hidden="true" className="size-4" />
				</Link>
			) : null}
			<div className="flex size-36 items-center justify-center rounded-[2rem] border-[3px] border-black bg-white p-4">
				<img
					alt=""
					className="h-full w-full object-contain"
					src={pokemon.identity.imageUrl}
				/>
			</div>
			<p className="mt-4 font-black text-muted-foreground text-xs uppercase tracking-[0.12em]">
				Pokédex n° {pokemon.identity.pokedexNumber.toString().padStart(4, "0")}
			</p>
			<div className="mt-1 flex min-w-0 flex-wrap items-center justify-center gap-2">
				<h2 className="truncate font-black text-3xl uppercase tracking-[-0.03em] sm:text-4xl">
					{pokemon.identity.name}
				</h2>
				<PokemonFormBadge formKind={pokemon.identity.formKind} />
			</div>
			<div className="mt-3 flex flex-wrap justify-center gap-2">
				{pokemon.identity.types.map((type) => (
					<PokemonTypeChip
						key={`${pokemon.identity.slug}-${type.key}`}
						type={type}
					/>
				))}
			</div>
			<p className="mt-4 font-bold text-muted-foreground text-sm">
				<strong className="font-black text-foreground text-xl">{total}</strong>{" "}
				points au total
			</p>
			<Link
				className="mt-4 inline-flex rounded-xl border-[3px] border-black bg-white px-4 py-2 font-black text-xs uppercase shadow-[0_3px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] focus-visible:outline-3 focus-visible:outline-offset-3 active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)] motion-reduce:transition-none"
				href={`/pokemon/${pokemon.identity.slug}`}
			>
				Voir la fiche
			</Link>
		</section>
	);
}

export default function ComparisonHero({ left, right }: Props) {
	const insights = right
		? getComparisonInsights(left.stats, right.stats)
		: null;
	const leftTotal = insights
		? insights.leftTotal
		: Object.values(left.stats).reduce((total, value) => total + value, 0);
	const totalDifference = insights
		? Math.abs(insights.leftTotal - insights.rightTotal)
		: null;
	const gap = insights?.largestGap;

	return (
		<Card className="overflow-hidden rounded-[2rem] border-[3px] border-black bg-card text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
			<Card.Content className="p-5 sm:p-7">
				<div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
					<PokemonSummary pokemon={left} total={leftTotal} />
					<div className="mx-auto grid size-14 place-items-center rounded-full border-[3px] border-black bg-primary font-black text-primary-foreground text-xl shadow-[0_4px_0_0_rgb(0_0_0)]">
						VS
					</div>
					{right && insights ? (
						<PokemonSummary
							isRemovable
							pokemon={right}
							removeHref={
								`/compare/${encodeURIComponent(left.identity.slug)}` as Route
							}
							total={insights.rightTotal}
						/>
					) : (
						<ComparisonOpponentPicker baseSlug={left.identity.slug} />
					)}
				</div>

				{insights && gap && totalDifference !== null ? (
					<div className="mt-7 grid gap-3 border-black border-t-[3px] pt-5 md:grid-cols-2">
						<div className="rounded-[1.35rem] border-[3px] border-black bg-secondary p-4 text-secondary-foreground">
							<p className="font-black text-xs uppercase tracking-[0.08em]">
								Écart total
							</p>
							<p className="mt-2 font-black text-lg">
								{totalDifference === 0
									? "Profils à égalité"
									: `${totalDifference} points d’écart`}
							</p>
							<p className="mt-1 font-semibold text-sm">
								Un total plus élevé ne suffit pas à déterminer le meilleur
								choix.
							</p>
						</div>
						<div className="rounded-[1.35rem] border-[3px] border-black bg-warning p-4 text-warning-foreground">
							<p className="font-black text-xs uppercase tracking-[0.08em]">
								Différence la plus marquée
							</p>
							<p className="mt-2 font-black text-lg">
								{gap.label} · {gap.absoluteDifference} points
							</p>
							<p className="mt-1 font-semibold text-sm">
								{left.identity.name} {gap.leftValue} — {right?.identity.name}{" "}
								{gap.rightValue}
							</p>
						</div>
					</div>
				) : null}
			</Card.Content>
		</Card>
	);
}
