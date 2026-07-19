import type { PokemonSearchResult } from "@pokemon-finder/api/pokemon/models";
import Link from "next/link";

import ComparePokemonButton from "@/components/compare-pokemon-button";
import PokemonFormBadge from "@/components/pokemon/pokemon-form-badge";
import PokemonTypeChip from "@/components/pokemon/pokemon-type-chip";

type Props = {
	results: PokemonSearchResult[];
	activeIndex: number;
	isLoading: boolean;
	hasError?: boolean;
	onSelect: () => void;
};

export function getNextSuggestionIndex(
	currentIndex: number,
	resultCount: number,
	direction: 1 | -1,
) {
	if (resultCount === 0) return -1;
	if (currentIndex < 0) return direction === 1 ? 0 : resultCount - 1;
	return (currentIndex + direction + resultCount) % resultCount;
}

export function CompactSearchSuggestions({
	results,
	activeIndex,
	isLoading,
	hasError = false,
	onSelect,
}: Props) {
	if (isLoading) {
		return (
			<div
				className="p-4 font-bold text-muted-foreground text-sm"
				role="status"
			>
				Recherche en cours…
			</div>
		);
	}

	if (hasError) {
		return (
			<div className="p-4 font-bold text-danger text-sm" role="status">
				Recherche momentanément indisponible.
			</div>
		);
	}

	if (results.length === 0) {
		return (
			<div
				className="p-4 font-bold text-muted-foreground text-sm"
				role="status"
			>
				Aucun Pokémon trouvé.
			</div>
		);
	}

	return (
		<div aria-label="Suggestions de Pokémon" role="listbox">
			{results.map((result, index) => {
				const isActive = activeIndex === index;

				return (
					<div
						className="border-black border-b-[3px] last:border-b-0"
						key={result.slug}
					>
						<div className="flex min-w-0 items-center">
							<Link
								aria-selected={isActive}
								className={`flex min-w-0 flex-1 items-center gap-3 p-3 outline-none transition-colors ${
									isActive ? "bg-warning/35" : "bg-white hover:bg-warning/20"
								}`}
								href={`/pokemon/${result.slug}`}
								id={`compact-search-option-${index}`}
								role="option"
								onClick={onSelect}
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
										<span className="truncate font-black uppercase">
											{result.name}
										</span>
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
							</Link>
							<ComparePokemonButton
								className="mr-3 size-10"
								onNavigate={onSelect}
								targetName={result.name}
								targetSlug={result.slug}
							/>
						</div>
					</div>
				);
			})}
		</div>
	);
}
