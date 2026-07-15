"use client";

import type { PokemonLeaderboardEntry } from "@pokemon-finder/api/pokemon/models";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import PokemonTypeChip from "@/components/pokemon/pokemon-type-chip";
import { orpc } from "@/utils/orpc";

import { getPokemonLeaderboardState } from "./pokemon-leaderboard-state";

const cardClassName =
	"group flex h-full min-h-56 flex-col rounded-[1.5rem] border-[3px] border-black bg-card p-4 shadow-[0_6px_0_0_rgb(0_0_0)] transition-transform hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-foreground active:translate-y-0 motion-reduce:transition-none";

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
		<p
			className="rounded-[1.5rem] border-[3px] border-black bg-card p-6 font-bold text-muted-foreground shadow-[0_6px_0_0_rgb(0_0_0)]"
			role="status"
		>
			{children}
		</p>
	);
}

function LeaderboardItem({
	entry,
	rank,
}: {
	entry: PokemonLeaderboardEntry;
	rank: number;
}) {
	return (
		<li>
			<Link className={cardClassName} href={`/pokemon/${entry.slug}`}>
				<div className="flex items-start justify-between gap-3">
					<span className="grid size-10 shrink-0 place-items-center rounded-full border-[3px] border-black bg-warning font-black">
						#{rank}
					</span>
					<img
						alt=""
						className="size-20 object-contain transition-transform group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none"
						src={entry.imageUrl}
					/>
				</div>

				<h3 className="mt-3 truncate font-black text-lg uppercase tracking-[0.03em]">
					{entry.name}
				</h3>
				<div className="mt-2 flex flex-wrap gap-1.5">
					{entry.types.map((type) => (
						<PokemonTypeChip
							key={`${entry.slug}-${type.key}`}
							className="border-2 px-2.5 py-0.5 shadow-none"
							type={type}
						/>
					))}
				</div>
				<p className="mt-auto pt-4 font-black text-muted-foreground text-sm">
					{entry.viewCount} ouverture(s)
				</p>
			</Link>
		</li>
	);
}

function LeaderboardList({ entries }: { entries: PokemonLeaderboardEntry[] }) {
	return (
		<ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
			{entries.map((entry, index) => (
				<LeaderboardItem entry={entry} key={entry.slug} rank={index + 1} />
			))}
		</ol>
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
			className="mt-14 lg:mt-18"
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
