"use client";

import { Card } from "@heroui/react";
import { ORPCError } from "@orpc/client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { IconExclamationMark, IconMagnifier } from "nucleo-arcade";

import Loader from "@/components/loader";
import PokemonFormBadge from "@/components/pokemon/pokemon-form-badge";
import {
	type ComparedPokemon,
	ComparisonHero,
	ComparisonMatchups,
	ComparisonStats,
} from "@/components/pokemon-comparison";
import { orpc } from "@/utils/orpc";

type Props = {
	slugA: string;
	slugB?: string;
};

function ComparisonErrorCard({
	slug,
	error,
}: {
	slug: string;
	error: unknown;
}) {
	const isRpcError = error instanceof ORPCError;
	const isNotFound = isRpcError && error.code === "NOT_FOUND";
	const title = isNotFound ? "Pokémon introuvable" : "Chargement interrompu";
	const description = isNotFound
		? `Aucun Pokémon ne correspond à « ${slug} ».`
		: isRpcError && error.code === "UPSTREAM_ERROR"
			? "PokeAPI est temporairement indisponible pour cette fiche."
			: "Une erreur inattendue est survenue pendant la comparaison.";
	const Icon = isNotFound ? IconMagnifier : IconExclamationMark;

	return (
		<Card className="rounded-[2rem] border-[3px] border-black bg-card/95 text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
			<Card.Content className="grid gap-5 p-6">
				<div className="flex items-start gap-4">
					<div className="grid size-14 shrink-0 place-items-center rounded-[1.5rem] border-[3px] border-black bg-linear-to-br from-warning via-white to-accent/60 shadow-[0_5px_0_0_rgb(0_0_0)]">
						<Icon className="size-6 text-foreground" />
					</div>
					<div className="space-y-2">
						<p className="font-black text-muted-foreground text-xs uppercase tracking-[0.16em]">
							Slot indisponible
						</p>
						<div>
							<Card.Title>{title}</Card.Title>
							<Card.Description>{description}</Card.Description>
						</div>
					</div>
				</div>

				<div className="flex flex-wrap gap-3">
					<Link
						className="inline-flex items-center justify-center rounded-2xl border-[3px] border-black bg-white px-5 py-3 font-black text-foreground text-xs uppercase tracking-[0.18em] shadow-[0_5px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)]"
						href="/"
					>
						Retour accueil
					</Link>
					<Link
						className="inline-flex items-center justify-center rounded-2xl border-[3px] border-black bg-linear-to-r from-primary via-rose-500 to-warning px-5 py-3 font-black text-primary-foreground text-xs uppercase tracking-[0.18em] shadow-[0_5px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)]"
						href={`/pokemon/${slug}`}
					>
						Tenter la fiche
					</Link>
				</div>
			</Card.Content>
		</Card>
	);
}

function GlobalErrorState({ slugA, slugB }: Props) {
	return (
		<main
			id="main-content"
			className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 px-4 py-8 md:px-6 lg:py-10 xl:px-10"
		>
			<Card className="mx-auto w-full max-w-2xl self-start rounded-[2rem] border-[3px] border-black bg-card/95 text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
				<Card.Content className="grid gap-6 p-6 sm:p-8">
					<div className="flex items-start gap-4">
						<div className="grid size-16 shrink-0 place-items-center rounded-[1.6rem] border-[3px] border-black bg-linear-to-br from-warning via-white to-accent/60 shadow-[0_6px_0_0_rgb(0_0_0)]">
							<IconExclamationMark className="size-7 text-foreground" />
						</div>
						<div className="space-y-3">
							<div className="inline-flex items-center rounded-full border-[3px] border-black bg-white px-4 py-1.5 font-black text-foreground text-xs uppercase tracking-[0.18em] shadow-[0_4px_0_0_rgb(0_0_0)]">
								Comparaison indisponible
							</div>
							<div className="space-y-2">
								<h1 className="font-black text-2xl uppercase tracking-[0.05em]">
									Impossible de charger les deux Pokémon
								</h1>
								<Card.Description>
									La comparaison entre {slugA} et {slugB} n’a pas pu être
									préparée.
								</Card.Description>
							</div>
						</div>
					</div>

					<div className="flex flex-wrap gap-3">
						<Link
							className="inline-flex items-center justify-center rounded-2xl border-[3px] border-black bg-linear-to-r from-primary via-rose-500 to-warning px-5 py-3 font-black text-primary-foreground text-xs uppercase tracking-[0.18em] shadow-[0_5px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)]"
							href="/"
						>
							Retour accueil
						</Link>
						<Link
							className="inline-flex items-center justify-center rounded-2xl border-[3px] border-black bg-white px-5 py-3 font-black text-foreground text-xs uppercase tracking-[0.18em] shadow-[0_5px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)]"
							href={`/pokemon/${slugA}`}
						>
							Essayer {slugA}
						</Link>
						<Link
							className="inline-flex items-center justify-center rounded-2xl border-[3px] border-black bg-white px-5 py-3 font-black text-foreground text-xs uppercase tracking-[0.18em] shadow-[0_5px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)]"
							href={`/pokemon/${slugB}`}
						>
							Essayer {slugB}
						</Link>
					</div>
				</Card.Content>
			</Card>
		</main>
	);
}

function SinglePokemonPanel({
	pokemon,
	errorSlug,
	error,
}: {
	pokemon?: ComparedPokemon;
	errorSlug?: string;
	error?: unknown;
}) {
	if (pokemon) {
		return (
			<Card className="rounded-[2rem] border-[3px] border-black bg-card/95 text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
				<Card.Content className="grid gap-4 p-5">
					<div className="flex items-center gap-4">
						<div className="grid size-20 shrink-0 place-items-center rounded-[1.6rem] border-[3px] border-black bg-linear-to-br from-white to-warning/35 shadow-[0_5px_0_0_rgb(0_0_0)]">
							<img
								alt={pokemon.identity.name}
								className="size-16 object-contain"
								src={pokemon.identity.imageUrl}
							/>
						</div>
						<div className="min-w-0">
							<p className="font-black text-muted-foreground text-xs uppercase tracking-[0.16em]">
								Comparaison partielle
							</p>
							<div className="flex min-w-0 flex-wrap items-center gap-2">
								<h2 className="truncate text-balance font-black text-3xl uppercase tracking-[-0.03em]">
									{pokemon.identity.name}
								</h2>
								<PokemonFormBadge formKind={pokemon.identity.formKind} />
							</div>
							<p className="truncate font-bold text-muted-foreground text-sm uppercase tracking-[0.12em]">
								/{pokemon.identity.slug}
							</p>
						</div>
					</div>

					<div className="grid gap-3 sm:grid-cols-2">
						<div className="rounded-[1.5rem] border-[3px] border-black bg-secondary p-4 text-secondary-foreground shadow-[0_5px_0_0_rgb(0_0_0)]">
							<p className="font-black text-xs uppercase tracking-[0.14em]">
								Base totale
							</p>
							<p className="mt-2 font-black text-3xl">
								{Object.values(pokemon.stats).reduce(
									(sum, value) => sum + value,
									0,
								)}
							</p>
						</div>
						<div className="rounded-[1.5rem] border-[3px] border-black bg-warning p-4 text-warning-foreground shadow-[0_5px_0_0_rgb(0_0_0)]">
							<p className="font-black text-xs uppercase tracking-[0.14em]">
								Faiblesses
							</p>
							<p className="mt-2 font-black text-3xl">
								{pokemon.matchups.weak.length}
							</p>
						</div>
					</div>

					<div className="flex flex-wrap gap-3">
						<Link
							className="inline-flex items-center justify-center rounded-2xl border-[3px] border-black bg-linear-to-r from-primary via-rose-500 to-warning px-5 py-3 font-black text-primary-foreground text-xs uppercase tracking-[0.18em] shadow-[0_5px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)]"
							href={`/pokemon/${pokemon.identity.slug}`}
						>
							Ouvrir la fiche
						</Link>
						<Link
							className="inline-flex items-center justify-center rounded-2xl border-[3px] border-black bg-white px-5 py-3 font-black text-foreground text-xs uppercase tracking-[0.18em] shadow-[0_5px_0_0_rgb(0_0_0)] transition-transform duration-150 ease-out hover:-translate-y-[1px] active:translate-y-[3px] active:shadow-[0_2px_0_0_rgb(0_0_0)]"
							href="/"
						>
							Retour accueil
						</Link>
					</div>
				</Card.Content>
			</Card>
		);
	}

	if (!errorSlug || !error) {
		return null;
	}

	return <ComparisonErrorCard error={error} slug={errorSlug} />;
}

export default function ComparePageClient({ slugA, slugB }: Props) {
	const hasRightSlug = Boolean(slugB);
	const leftQuery = useQuery(
		orpc.getPokemonBySlug.queryOptions({ input: { slug: slugA } }),
	);
	const rightQuery = useQuery({
		...orpc.getPokemonBySlug.queryOptions({
			input: { slug: slugB ?? "" },
		}),
		enabled: hasRightSlug,
	});

	const bothLoadingInitially =
		(leftQuery.isPending || (hasRightSlug && rightQuery.isPending)) &&
		!leftQuery.data &&
		!rightQuery.data &&
		!leftQuery.error &&
		!rightQuery.error;

	if (bothLoadingInitially) {
		return (
			<main id="main-content">
				<Loader />
			</main>
		);
	}

	if (hasRightSlug && slugB && leftQuery.error && rightQuery.error) {
		return <GlobalErrorState slugA={slugA} slugB={slugB} />;
	}

	const leftPokemon = leftQuery.data;
	const rightPokemon = rightQuery.data;

	if (leftPokemon && rightPokemon) {
		return (
			<main
				id="main-content"
				className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col gap-6 px-4 py-8 md:px-6 lg:py-10 xl:px-10"
			>
				<ComparisonHero left={leftPokemon} right={rightPokemon} />
				<ComparisonStats left={leftPokemon} right={rightPokemon} />
				<ComparisonMatchups left={leftPokemon} right={rightPokemon} />
			</main>
		);
	}

	if (leftPokemon && !hasRightSlug) {
		return (
			<main
				id="main-content"
				className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col gap-6 px-4 py-8 md:px-6 lg:py-10 xl:px-10"
			>
				<ComparisonHero left={leftPokemon} />
			</main>
		);
	}

	return (
		<main
			id="main-content"
			className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col gap-6 px-4 py-8 md:px-6 lg:py-10 xl:px-10"
		>
			<Card className="rounded-[2rem] border-[3px] border-black bg-card/95 text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
				<Card.Header>
					<h1 className="font-black text-2xl uppercase tracking-[0.05em]">
						Comparaison partielle
					</h1>
					<Card.Description>
						Une fiche a chargé correctement. L’autre peut être relancée depuis
						l’accueil.
					</Card.Description>
				</Card.Header>
			</Card>
			<div className="grid gap-6 xl:grid-cols-2">
				<SinglePokemonPanel
					error={leftQuery.error ?? undefined}
					errorSlug={leftQuery.error ? slugA : undefined}
					pokemon={leftPokemon}
				/>
				<SinglePokemonPanel
					error={rightQuery.error ?? undefined}
					errorSlug={rightQuery.error ? slugB : undefined}
					pokemon={rightPokemon}
				/>
			</div>
		</main>
	);
}
