"use client";

import { Button, Input } from "@heroui/react";
import type { PokemonSearchResult } from "@pokemon-finder/api/pokemon/models";
import { normalizePokemonSlug } from "@pokemon-finder/api/pokemon/slug";
import { cn } from "@pokemon-finder/ui/lib/utils";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconMagnifier, IconXmark } from "nucleo-arcade";
import {
	startTransition,
	useDeferredValue,
	useEffect,
	useRef,
	useState,
} from "react";
import PokemonFormBadge from "@/components/pokemon/pokemon-form-badge";
import PokemonTypeChip from "@/components/pokemon/pokemon-type-chip";
import { orpc } from "@/utils/orpc";

import {
	CompactSearchSuggestions,
	getNextSuggestionIndex,
} from "./compact-search-suggestions";

type Props = {
	variant?: "hero" | "compact";
	className?: string;
};

const FEATURED_POKEMON = [
	{ slug: "pikachu", name: "Pikachu" },
	{ slug: "lucario", name: "Lucario" },
	{ slug: "gardevoir", name: "Gardevoir" },
	{ slug: "dragapult", name: "Lanssorien" },
	{ slug: "eevee", name: "Évoli" },
	{ slug: "charizard", name: "Dracaufeu" },
] as const;

const actionClassName =
	"inline-flex items-center justify-center rounded-xl border-[3px] border-black px-4 py-2.5 text-xs font-black uppercase tracking-[0.1em] shadow-[0_4px_0_0_rgb(0_0_0)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_2px_0_0_rgb(0_0_0)] motion-reduce:transition-none";

function SearchResultRow({
	result,
	comparisonBase,
	onCompare,
}: {
	result: PokemonSearchResult;
	comparisonBase: PokemonSearchResult | null;
	onCompare: (result: PokemonSearchResult) => void;
}) {
	const isSelected = comparisonBase?.slug === result.slug;

	return (
		<li className="grid gap-4 border-black border-b-[3px] p-4 last:border-b-0 sm:grid-cols-[1fr_auto] sm:items-center">
			<div className="flex min-w-0 items-center gap-4">
				<div className="grid size-16 shrink-0 place-items-center rounded-[1.25rem] border-[3px] border-black bg-warning/25">
					<img
						alt=""
						className="size-13 object-contain"
						src={result.imageUrl}
					/>
				</div>
				<div className="min-w-0">
					<div className="flex min-w-0 flex-wrap items-center gap-2">
						<p className="truncate font-black text-lg uppercase tracking-[0.03em]">
							{result.name}
						</p>
						<PokemonFormBadge formKind={result.formKind} />
					</div>
					<div className="mt-1 flex flex-wrap gap-1.5">
						{result.types.map((type) => (
							<PokemonTypeChip
								key={`${result.slug}-${type.key}`}
								className="px-2.5 py-0.5"
								type={type}
							/>
						))}
					</div>
				</div>
			</div>

			<div className="flex gap-2 sm:justify-end">
				<Link
					className={`${actionClassName} flex-1 bg-linear-to-r from-primary via-rose-500 to-warning text-primary-foreground sm:flex-none`}
					href={`/pokemon/${result.slug}`}
				>
					Voir la fiche
				</Link>
				<Button
					aria-label={
						comparisonBase
							? `Comparer ${comparisonBase.name} avec ${result.name}`
							: `Comparer ${result.name}`
					}
					aria-pressed={isSelected}
					className="flex-1 sm:flex-none"
					variant={isSelected ? "primary" : "outline"}
					onPress={() => onCompare(result)}
				>
					{isSelected ? "Sélectionné" : "Comparer"}
				</Button>
			</div>
		</li>
	);
}

export default function PokemonSearch({ variant = "hero", className }: Props) {
	const router = useRouter();
	const [query, setQuery] = useState("");
	const [comparisonBase, setComparisonBase] =
		useState<PokemonSearchResult | null>(null);
	const [comparisonError, setComparisonError] = useState<string | null>(null);
	const [isCompactMenuOpen, setIsCompactMenuOpen] = useState(false);
	const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
	const compactSearchRef = useRef<HTMLDivElement>(null);
	const deferredQuery = useDeferredValue(query.trim());
	const hasSearchQuery = deferredQuery.length >= 2;
	const isCompact = variant === "compact";
	const searchResults = useQuery({
		...orpc.searchPokemon.queryOptions({
			input: { query: deferredQuery || "pikachu" },
		}),
		enabled: hasSearchQuery,
	});
	const isLoading =
		hasSearchQuery &&
		(searchResults.isPending ||
			(searchResults.isFetching && !searchResults.data));
	const compactResults = searchResults.data ?? [];

	useEffect(() => {
		if (!isCompact) return;
		setActiveSuggestionIndex(compactResults.length > 0 ? 0 : -1);
	}, [compactResults.length, isCompact]);

	useEffect(() => {
		if (!isCompact) return;

		function handlePointerDown(event: PointerEvent) {
			if (
				compactSearchRef.current &&
				!compactSearchRef.current.contains(event.target as Node)
			) {
				setIsCompactMenuOpen(false);
			}
		}

		document.addEventListener("pointerdown", handlePointerDown);
		return () => document.removeEventListener("pointerdown", handlePointerDown);
	}, [isCompact]);

	function clearComparisonState() {
		setComparisonBase(null);
		setComparisonError(null);
	}

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const nextSlug =
			searchResults.data?.find(
				(result) => result.name.toLowerCase() === query.trim().toLowerCase(),
			)?.slug ?? normalizePokemonSlug(query);

		if (!nextSlug) {
			return;
		}

		clearComparisonState();
		setIsCompactMenuOpen(false);
		startTransition(() => router.push(`/pokemon/${nextSlug}`));
	}

	function handleCompactKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
		if (!isCompact) return;

		if (event.key === "Escape") {
			setIsCompactMenuOpen(false);
			return;
		}

		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			setIsCompactMenuOpen(true);
			setActiveSuggestionIndex((currentIndex) =>
				getNextSuggestionIndex(
					currentIndex,
					compactResults.length,
					event.key === "ArrowDown" ? 1 : -1,
				),
			);
			return;
		}

		if (event.key === "Enter" && isCompactMenuOpen) {
			const activeResult = compactResults[activeSuggestionIndex];
			if (!activeResult) return;

			event.preventDefault();
			setIsCompactMenuOpen(false);
			startTransition(() => router.push(`/pokemon/${activeResult.slug}`));
		}
	}

	function handleCompareSelection(result: PokemonSearchResult) {
		setComparisonError(null);
		if (!comparisonBase) {
			setComparisonBase(result);
			return;
		}
		if (comparisonBase.slug === result.slug) {
			setComparisonError("Choisis un second Pokémon différent.");
			return;
		}
		startTransition(() =>
			router.push(`/compare/${comparisonBase.slug}/${result.slug}`),
		);
	}

	const liveMessage = comparisonError
		? comparisonError
		: isLoading
			? "Recherche en cours."
			: comparisonBase
				? `Premier choix : ${comparisonBase.name}. Choisis un second Pokémon.`
				: searchResults.error
					? "La recherche est momentanément indisponible."
					: hasSearchQuery && searchResults.data?.length === 0
						? "Aucun Pokémon trouvé."
						: hasSearchQuery && searchResults.data
							? `${searchResults.data.length} résultat(s) trouvé(s).`
							: "";

	return (
		<div
			className={cn("w-full", isCompact && "relative", className)}
			ref={isCompact ? compactSearchRef : undefined}
		>
			<div
				aria-atomic="true"
				aria-live="polite"
				className="sr-only"
				role="status"
			>
				{liveMessage}
			</div>

			<search aria-label="Rechercher un Pokémon">
				<form
					aria-label="Rechercher un Pokémon"
					className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
					onSubmit={handleSubmit}
				>
					<Input
						aria-activedescendant={
							isCompact && isCompactMenuOpen && activeSuggestionIndex >= 0
								? `compact-search-option-${activeSuggestionIndex}`
								: undefined
						}
						aria-autocomplete={isCompact ? "list" : undefined}
						aria-controls={isCompact ? "compact-search-suggestions" : undefined}
						aria-expanded={isCompact ? isCompactMenuOpen : undefined}
						aria-label="Rechercher un Pokémon"
						className="min-w-0 flex-1"
						placeholder={
							isCompact ? "Chercher un Pokémon" : "Ex. Pikachu, Évoli ou 25"
						}
						role={isCompact ? "combobox" : undefined}
						type="search"
						value={query}
						onChange={(event) => {
							setQuery(event.target.value);
							setComparisonError(null);
							if (isCompact) {
								setIsCompactMenuOpen(event.target.value.trim().length >= 2);
							}
						}}
						onFocus={() => {
							if (isCompact && query.trim().length >= 2) {
								setIsCompactMenuOpen(true);
							}
						}}
						onKeyDown={handleCompactKeyDown}
					/>
					<Button
						className={cn(
							"shrink-0",
							isCompact ? "w-full px-3 sm:w-auto sm:px-5" : "w-full sm:w-auto",
						)}
						type="submit"
					>
						<IconMagnifier aria-hidden="true" className="size-4" />
						<span className={cn(isCompact && "hidden sm:inline")}>
							Voir la fiche
						</span>
					</Button>
				</form>
			</search>

			{isCompact && isCompactMenuOpen && hasSearchQuery ? (
				<div
					className="absolute top-full right-0 left-0 z-50 mt-3 max-h-[min(28rem,70vh)] overflow-y-auto rounded-[1.5rem] border-[3px] border-black bg-white shadow-[0_8px_0_0_rgb(0_0_0)]"
					id="compact-search-suggestions"
				>
					<CompactSearchSuggestions
						activeIndex={activeSuggestionIndex}
						hasError={Boolean(searchResults.error)}
						isLoading={isLoading}
						results={compactResults}
						onSelect={() => setIsCompactMenuOpen(false)}
					/>
				</div>
			) : null}

			{isCompact ? null : (
				<div aria-busy={searchResults.isFetching} className="mt-5">
					{comparisonBase ? (
						<div className="mb-4 flex flex-col gap-3 rounded-[1.25rem] border-[3px] border-black bg-secondary p-4 text-secondary-foreground sm:flex-row sm:items-center sm:justify-between">
							<p className="font-bold text-sm">
								Premier choix : <strong>{comparisonBase.name}</strong>.
								Sélectionne maintenant son adversaire.
							</p>
							<Button
								className="shrink-0"
								variant="outline"
								onPress={clearComparisonState}
							>
								<IconXmark aria-hidden="true" className="size-4" />
								Annuler
							</Button>
						</div>
					) : null}

					{comparisonError ? (
						<p
							className="mb-4 rounded-xl border-[3px] border-black bg-danger px-4 py-3 font-bold text-danger-foreground text-sm"
							role="alert"
						>
							{comparisonError}
						</p>
					) : null}

					{!hasSearchQuery ? (
						<div>
							<p className="mb-3 font-black text-sm uppercase tracking-[0.1em]">
								Recherches rapides
							</p>
							<div className="flex flex-wrap gap-2">
								{FEATURED_POKEMON.map((pokemon) => (
									<Link
										key={pokemon.slug}
										className={`${actionClassName} bg-white`}
										href={`/pokemon/${pokemon.slug}`}
									>
										{pokemon.name}
									</Link>
								))}
							</div>
						</div>
					) : isLoading ? (
						<div className="rounded-[1.25rem] border-[3px] border-black bg-warning/35 p-5">
							<p className="font-black uppercase">Recherche en cours…</p>
							<p className="mt-1 font-semibold text-muted-foreground text-sm">
								Les résultats arrivent.
							</p>
						</div>
					) : searchResults.error ? (
						<div className="rounded-[1.25rem] border-[3px] border-black bg-danger p-5 text-danger-foreground">
							<p className="font-black uppercase">Recherche indisponible</p>
							<p className="mt-1 font-semibold text-sm">
								Réessaie dans quelques instants.
							</p>
						</div>
					) : searchResults.data && searchResults.data.length > 0 ? (
						<ul className="overflow-hidden rounded-[1.5rem] border-[3px] border-black bg-white shadow-[0_6px_0_0_rgb(0_0_0)]">
							{searchResults.data.map((result) => (
								<SearchResultRow
									key={result.slug}
									comparisonBase={comparisonBase}
									result={result}
									onCompare={handleCompareSelection}
								/>
							))}
						</ul>
					) : (
						<div className="rounded-[1.25rem] border-[3px] border-black bg-white p-5">
							<p className="font-black uppercase">Aucun Pokémon trouvé</p>
							<p className="mt-1 font-semibold text-muted-foreground text-sm">
								Essaie un nom plus court, un numéro du Pokédex ou une autre
								orthographe.
							</p>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
