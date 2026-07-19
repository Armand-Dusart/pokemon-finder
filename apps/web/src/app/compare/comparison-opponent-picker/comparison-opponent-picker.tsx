"use client";

import { Input } from "@heroui/react";
import type { PokemonSearchResult } from "@pokemon-finder/api/pokemon/models";
import { normalizePokemonSlug } from "@pokemon-finder/api/pokemon/slug";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useDeferredValue, useState } from "react";

import PokemonFormBadge from "@/components/pokemon/pokemon-form-badge";
import PokemonTypeChip from "@/components/pokemon/pokemon-type-chip";
import { orpc } from "@/utils/orpc";

type Props = {
	baseSlug: string;
};

export function getComparisonDestination(
	baseSlug: string,
	targetSlug: string,
): Route | null {
	const normalizedBaseSlug = normalizePokemonSlug(baseSlug);
	const normalizedTargetSlug = normalizePokemonSlug(targetSlug);

	if (!normalizedTargetSlug || normalizedBaseSlug === normalizedTargetSlug) {
		return null;
	}

	return `/compare/${encodeURIComponent(normalizedBaseSlug)}/${encodeURIComponent(normalizedTargetSlug)}` as Route;
}

function SearchResult({
	result,
	onSelect,
}: {
	result: PokemonSearchResult;
	onSelect: (slug: string) => void;
}) {
	return (
		<li>
			<button
				className="flex w-full min-w-0 items-center gap-3 border-black border-b-[3px] bg-white p-3 text-left transition-colors last:border-b-0 hover:bg-warning/20 focus-visible:bg-warning/35 focus-visible:outline-3 focus-visible:outline-offset-[-3px]"
				type="button"
				onClick={() => onSelect(result.slug)}
			>
				<div className="grid size-12 shrink-0 place-items-center rounded-xl border-[3px] border-black bg-warning/20">
					<img
						alt=""
						className="size-10 object-contain"
						src={result.imageUrl}
					/>
				</div>
				<div className="min-w-0 flex-1">
					<div className="flex min-w-0 flex-wrap items-center gap-2">
						<span className="truncate font-black uppercase">{result.name}</span>
						<PokemonFormBadge formKind={result.formKind} />
					</div>
					<div className="mt-1 flex flex-wrap gap-1.5">
						{result.types.map((type) => (
							<PokemonTypeChip
								key={`${result.slug}-${type.key}`}
								className="px-2 py-0 text-[0.65rem]"
								type={type}
							/>
						))}
					</div>
				</div>
			</button>
		</li>
	);
}

export default function ComparisonOpponentPicker({ baseSlug }: Props) {
	const router = useRouter();
	const [term, setTerm] = useState("");
	const [duplicateError, setDuplicateError] = useState(false);
	const query = useDeferredValue(term.trim());
	const hasSearchQuery = query.length >= 2;
	const searchResults = useQuery({
		...orpc.searchPokemon.queryOptions({
			input: { query: query || "pikachu" },
		}),
		enabled: hasSearchQuery,
	});
	const results = searchResults.data ?? [];
	const isLoading =
		hasSearchQuery &&
		(searchResults.isPending ||
			(searchResults.isFetching && !searchResults.data));

	function handleSelect(targetSlug: string) {
		const destination = getComparisonDestination(baseSlug, targetSlug);

		if (!destination) {
			setDuplicateError(true);
			return;
		}

		setDuplicateError(false);
		router.push(destination);
	}

	return (
		<section
			aria-label="Choisir un adversaire"
			className="flex min-w-0 flex-col rounded-[2rem] border-[3px] border-black border-dashed bg-warning/15 p-5 text-center"
		>
			<p className="font-black text-muted-foreground text-xs uppercase tracking-[0.12em]">
				Comparaison
			</p>
			<h2 className="mt-1 font-black text-3xl uppercase tracking-[-0.03em] sm:text-4xl">
				Choisir un adversaire
			</h2>
			<p className="mt-3 font-semibold text-muted-foreground text-sm">
				Recherche un Pokémon pour compléter la comparaison.
			</p>
			<div className="mt-5 text-left">
				<Input
					aria-label="Rechercher un adversaire"
					placeholder="Ex. Évoli ou 133"
					type="search"
					value={term}
					onChange={(event) => {
						setTerm(event.target.value);
						setDuplicateError(false);
					}}
				/>
			</div>

			{duplicateError ? (
				<p className="mt-3 font-bold text-danger text-sm" role="alert">
					Choisis un Pokémon différent.
				</p>
			) : null}

			<div className="mt-4 overflow-hidden rounded-[1.25rem] border-[3px] border-black bg-white text-left">
				{!hasSearchQuery ? (
					<p
						className="p-4 font-bold text-muted-foreground text-sm"
						role="status"
					>
						Saisis au moins 2 caractères.
					</p>
				) : isLoading ? (
					<p
						className="p-4 font-bold text-muted-foreground text-sm"
						role="status"
					>
						Recherche en cours…
					</p>
				) : searchResults.error ? (
					<p className="p-4 font-bold text-danger text-sm" role="status">
						Recherche momentanément indisponible.
					</p>
				) : results.length === 0 ? (
					<p
						className="p-4 font-bold text-muted-foreground text-sm"
						role="status"
					>
						Aucun Pokémon trouvé.
					</p>
				) : (
					<ul aria-label="Suggestions de Pokémon">
						{results.map((result) => (
							<SearchResult
								key={result.slug}
								onSelect={handleSelect}
								result={result}
							/>
						))}
					</ul>
				)}
			</div>
		</section>
	);
}
