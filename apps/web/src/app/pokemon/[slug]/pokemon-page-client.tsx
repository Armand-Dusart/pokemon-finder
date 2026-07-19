"use client";

import { Card } from "@heroui/react";
import { ORPCError } from "@orpc/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { IconExclamationMark, IconMagnifier } from "nucleo-arcade";
import { useEffect, useRef } from "react";

import Loader from "@/components/loader";
import PokemonEvolutions from "@/components/pokemon/pokemon-evolutions";
import PokemonHero from "@/components/pokemon/pokemon-hero";
import PokemonStats from "@/components/pokemon/pokemon-stats";
import PokemonTypeMatchups from "@/components/pokemon/pokemon-type-matchups";
import PokemonVariants from "@/components/pokemon/pokemon-variants";
import { orpc } from "@/utils/orpc";

import {
	invalidatePokemonLeaderboard,
	shouldRecordPokemonView,
} from "./pokemon-view-tracking";

type Props = {
	slug: string;
};

function ErrorState({ error, slug }: { error: unknown; slug: string }) {
	const isRpcError = error instanceof ORPCError;
	const isNotFound = isRpcError && error.code === "NOT_FOUND";
	const title = isNotFound ? "Pokémon introuvable" : "Erreur de chargement";
	const description = isNotFound
		? "Aucun Pokémon local ou distant ne correspond à cette recherche."
		: isRpcError && error.code === "UPSTREAM_ERROR"
			? "PokeAPI est temporairement indisponible."
			: "Une erreur inattendue est survenue.";
	const Icon = isNotFound ? IconMagnifier : IconExclamationMark;

	return (
		<main
			id="main-content"
			className="mx-auto flex w-full max-w-7xl flex-1 px-4 py-8 md:px-6 lg:py-10 xl:px-10"
		>
			<Card className="mx-auto w-full max-w-2xl self-start rounded-[2rem] border-[3px] border-black bg-card/95 text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
				<Card.Content className="grid gap-6 p-6 sm:p-8">
					<div className="flex items-start gap-4">
						<div className="grid size-16 shrink-0 place-items-center rounded-[1.6rem] border-[3px] border-black bg-linear-to-br from-warning via-white to-accent/60 shadow-[0_6px_0_0_rgb(0_0_0)]">
							<Icon className="size-7 text-foreground" />
						</div>
						<div className="space-y-3">
							<div className="inline-flex items-center rounded-full border-[3px] border-black bg-white px-4 py-1.5 font-black text-foreground text-xs uppercase tracking-[0.18em] shadow-[0_4px_0_0_rgb(0_0_0)]">
								{isNotFound ? "Recherche vide" : "Chargement interrompu"}
							</div>
							<div className="space-y-2">
								<h1 className="font-black text-2xl uppercase tracking-[0.06em]">
									{title}
								</h1>
								<Card.Description>{description}</Card.Description>
							</div>
						</div>
					</div>

					<div className="flex flex-wrap gap-3">
						<Link
							className="inline-flex items-center justify-center rounded-2xl border-[3px] border-black bg-linear-to-r from-primary via-rose-500 to-warning px-5 py-3 font-black text-primary-foreground text-xs uppercase tracking-[0.18em] shadow-[0_5px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)]"
							href="/"
						>
							Retour a l&apos;accueil
						</Link>
						{!isNotFound ? (
							<Link
								className="inline-flex items-center justify-center rounded-2xl border-[3px] border-black bg-white px-5 py-3 font-black text-foreground text-xs uppercase tracking-[0.18em] shadow-[0_5px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)]"
								href={`/pokemon/${slug}`}
							>
								Reessayer cette fiche
							</Link>
						) : null}
					</div>
				</Card.Content>
			</Card>
		</main>
	);
}

export default function PokemonPageClient({ slug }: Props) {
	const queryClient = useQueryClient();
	const pokemonQuery = useQuery(
		orpc.getPokemonBySlug.queryOptions({ input: { slug } }),
	);
	const variantsQuery = useQuery({
		...orpc.getPokemonVariants.queryOptions({
			input: {
				slug: pokemonQuery.data?.identity.slug ?? slug,
			},
		}),
		enabled: pokemonQuery.isSuccess,
		retry: false,
	});
	const recordedSlug = useRef<string | null>(null);
	const recordView = useMutation(
		orpc.recordPokemonView.mutationOptions({
			onError: () => undefined,
			onSuccess: (result) => invalidatePokemonLeaderboard(queryClient, result),
		}),
	);

	useEffect(() => {
		const loadedSlug = pokemonQuery.data?.identity.slug;
		if (
			!shouldRecordPokemonView(
				recordedSlug.current,
				loadedSlug,
				pokemonQuery.isSuccess,
			)
		)
			return;

		if (!loadedSlug) return;
		recordedSlug.current = loadedSlug;
		recordView.mutate({ slug: loadedSlug });
	}, [
		pokemonQuery.data?.identity.slug,
		pokemonQuery.isSuccess,
		recordView.mutate,
	]);

	if (pokemonQuery.isLoading) {
		return (
			<main id="main-content">
				<Loader />
			</main>
		);
	}

	if (pokemonQuery.error) {
		return <ErrorState error={pokemonQuery.error} slug={slug} />;
	}

	if (!pokemonQuery.data) {
		return null;
	}

	return (
		<main
			id="main-content"
			className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col gap-6 px-4 py-8 md:px-6 lg:py-10 xl:px-10"
		>
			<PokemonHero
				identity={pokemonQuery.data.identity}
				matchups={pokemonQuery.data.matchups}
				stats={pokemonQuery.data.stats}
			/>
			<PokemonTypeMatchups matchups={pokemonQuery.data.matchups} />
			<PokemonStats stats={pokemonQuery.data.stats} />
			<PokemonEvolutions
				currentSlug={pokemonQuery.data.identity.slug}
				evolutions={pokemonQuery.data.evolutions}
			/>
			<PokemonVariants
				currentSlug={pokemonQuery.data.identity.slug}
				variants={variantsQuery.data ?? []}
			/>
		</main>
	);
}
