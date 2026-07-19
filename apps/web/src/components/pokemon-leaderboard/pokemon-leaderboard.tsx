"use client";

import type { PokemonLeaderboardEntry } from "@pokemon-finder/api/pokemon/models";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import ComparePokemonButton from "@/components/compare-pokemon-button";
import PokemonFormBadge from "@/components/pokemon/pokemon-form-badge";
import PokemonTypeChip from "@/components/pokemon/pokemon-type-chip";
import { orpc } from "@/utils/orpc";

import { getPokemonLeaderboardState } from "./pokemon-leaderboard-state";

const interactiveCardClassName =
	"group flex h-full flex-col rounded-[1.5rem] border-[3px] border-black p-4 shadow-[0_6px_0_0_rgb(0_0_0)] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-foreground";

const interactiveCardItemClassName =
	"group relative h-full transition-transform hover:-translate-y-1 focus-within:-translate-y-1 active:translate-y-0 motion-reduce:transition-none";

const podiumStyles = {
	1: {
		item: "lg:col-start-2 lg:row-start-1",
		card: "min-h-72 bg-warning/35 lg:min-h-80",
		badge: "bg-warning",
		label: "Champion",
		image: "size-28 lg:size-32",
	},
	2: {
		item: "lg:col-start-1 lg:row-start-1",
		card: "min-h-64 bg-muted lg:min-h-72",
		badge: "bg-white",
		label: "Deuxième",
		image: "size-24 lg:size-28",
	},
	3: {
		item: "lg:col-start-3 lg:row-start-1",
		card: "min-h-60 bg-primary/15 lg:min-h-64",
		badge: "bg-primary text-primary-foreground",
		label: "Troisième",
		image: "size-24",
	},
} as const;

function LeaderboardLoading() {
	return (
		<div>
			<p className="sr-only" role="status">
				Chargement du classement.
			</p>
			<ol aria-busy="true" className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
				{Array.from({ length: 5 }, (_, index) => (
					<li
						aria-hidden="true"
						className="h-56 animate-pulse rounded-[1.5rem] border-[3px] border-black bg-muted/60 motion-reduce:animate-none"
						key={index}
					/>
				))}
			</ol>
		</div>
	);
}

function LeaderboardMessage({ children }: { children: React.ReactNode }) {
	return (
		<p className="font-bold text-muted-foreground" role="status">
			{children}
		</p>
	);
}

function PokemonEntryDetails({ entry }: { entry: PokemonLeaderboardEntry }) {
	return (
		<>
			<div className="flex min-w-0 flex-wrap items-center gap-2">
				<h3 className="truncate font-black text-lg uppercase tracking-[0.03em]">
					{entry.name}
				</h3>
				<PokemonFormBadge formKind={entry.formKind} />
			</div>
			<div className="mt-2 flex flex-wrap gap-1.5">
				{entry.types.map((type) => (
					<PokemonTypeChip
						key={`${entry.slug}-${type.key}`}
						className="px-2.5 py-0.5"
						type={type}
					/>
				))}
			</div>
			<p className="mt-auto pt-4 pr-14 font-black text-muted-foreground text-sm">
				{entry.viewCount} ouverture(s)
			</p>
		</>
	);
}

function PodiumItem({
	entry,
	rank,
}: {
	entry: PokemonLeaderboardEntry;
	rank: 1 | 2 | 3;
}) {
	const style = podiumStyles[rank];

	return (
		<li
			className={`${style.item} ${interactiveCardItemClassName}`}
			data-podium-rank={rank}
		>
			<Link
				className={`${interactiveCardClassName} ${style.card}`}
				href={`/pokemon/${entry.slug}`}
			>
				<div className="flex items-start justify-between gap-3">
					<div>
						<span
							className={`grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-black font-black text-lg ${style.badge}`}
						>
							#{rank}
						</span>
						<p className="mt-2 font-black text-muted-foreground text-xs uppercase tracking-[0.12em]">
							{style.label}
						</p>
					</div>
					<img
						alt=""
						className={`${style.image} object-contain transition-transform group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none`}
						src={entry.imageUrl}
					/>
				</div>
				<PokemonEntryDetails entry={entry} />
			</Link>
			<ComparePokemonButton
				className="absolute right-4 bottom-4 z-10"
				targetName={entry.name}
				targetSlug={entry.slug}
			/>
		</li>
	);
}

function HonorableMentionItem({
	entry,
	rank,
}: {
	entry: PokemonLeaderboardEntry;
	rank: number;
}) {
	return (
		<li className={interactiveCardItemClassName} data-honorable-rank={rank}>
			<Link
				className={`${interactiveCardClassName} min-h-48 bg-card sm:min-h-44`}
				href={`/pokemon/${entry.slug}`}
			>
				<div className="mb-3 flex items-start justify-between gap-3">
					<span className="grid size-10 shrink-0 place-items-center rounded-full border-[3px] border-black bg-secondary font-black">
						#{rank}
					</span>
					<img
						alt=""
						className="size-20 object-contain transition-transform group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none"
						src={entry.imageUrl}
					/>
				</div>
				<PokemonEntryDetails entry={entry} />
			</Link>
			<ComparePokemonButton
				className="absolute right-4 bottom-4 z-10"
				targetName={entry.name}
				targetSlug={entry.slug}
			/>
		</li>
	);
}

export function LeaderboardList({
	entries,
}: {
	entries: PokemonLeaderboardEntry[];
}) {
	const podium = entries.slice(0, 3);
	const honorableMentions = entries.slice(3);

	return (
		<div className="space-y-8">
			<ol
				className="grid items-end gap-4 lg:grid-cols-3"
				data-leaderboard-group="podium"
			>
				{podium.map((entry, index) => (
					<PodiumItem
						entry={entry}
						key={entry.slug}
						rank={(index + 1) as 1 | 2 | 3}
					/>
				))}
			</ol>

			{honorableMentions.length > 0 ? (
				<section aria-labelledby="honorable-mentions-title">
					<div className="mb-4 flex items-center gap-3">
						<h3
							className="shrink-0 font-black text-xl uppercase tracking-[0.06em]"
							id="honorable-mentions-title"
						>
							Mentions honorables
						</h3>
						<div aria-hidden="true" className="h-[3px] flex-1 bg-black" />
					</div>
					<ol
						className="grid gap-4 md:grid-cols-2"
						data-leaderboard-group="honorable-mentions"
						start={4}
					>
						{honorableMentions.map((entry, index) => (
							<HonorableMentionItem
								entry={entry}
								key={entry.slug}
								rank={index + 4}
							/>
						))}
					</ol>
				</section>
			) : null}
		</div>
	);
}

export default function PokemonLeaderboard() {
	const leaderboard = useQuery(orpc.getPokemonLeaderboard.queryOptions());
	const entries = leaderboard.data ?? [];
	const state = getPokemonLeaderboardState({
		isPending: leaderboard.isPending,
		isError: leaderboard.isError,
		entryCount: entries.length,
	});

	return (
		<section
			aria-labelledby="pokemon-leaderboard-title"
			className="mt-14 rounded-[1.5rem] border-[3px] border-black bg-card p-6 shadow-[0_6px_0_0_rgb(0_0_0)] lg:mt-18"
		>
			<div className="mb-6 max-w-2xl">
				<h2
					className="font-black text-3xl uppercase tracking-[-0.03em] sm:text-4xl"
					id="pokemon-leaderboard-title"
				>
					Les plus recherchés
				</h2>
				<p className="mt-2 font-semibold text-muted-foreground">
					Classement cumulé depuis le lancement du compteur.
				</p>
			</div>

			{state === "loading" ? <LeaderboardLoading /> : null}
			{state === "error" ? (
				<LeaderboardMessage>
					Le classement est momentanément indisponible.
				</LeaderboardMessage>
			) : null}
			{state === "empty" ? (
				<LeaderboardMessage>
					Consulte une première fiche pour lancer le classement.
				</LeaderboardMessage>
			) : null}
			{state === "ready" ? <LeaderboardList entries={entries} /> : null}
		</section>
	);
}
