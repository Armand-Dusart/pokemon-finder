import { Card } from "@heroui/react";
import Link from "next/link";

import ComparePokemonButton from "@/components/compare-pokemon-button";

import PokemonFormBadge from "../pokemon-form-badge";
import PokemonTypeChip from "../pokemon-type-chip";
import type { PokemonVariant } from "../types";

type Props = {
	currentSlug: string;
	variants: PokemonVariant[];
};

function VariantContent({
	isCurrent,
	variant,
}: {
	isCurrent: boolean;
	variant: PokemonVariant;
}) {
	return (
		<>
			<div className="flex aspect-square w-full shrink-0 items-center justify-center overflow-hidden rounded-[1.5rem] border-[3px] border-black bg-white p-3">
				<img
					alt={variant.name}
					className="block h-full w-full object-contain object-center drop-shadow-[0_8px_12px_rgba(0,0,0,0.18)]"
					src={variant.imageUrl}
				/>
			</div>
			<div className="min-w-0">
				<div className="flex flex-wrap items-start justify-between gap-2">
					<div className="min-w-0">
						<p className="font-black text-muted-foreground text-xs uppercase tracking-[0.12em]">
							{variant.formLabel}
						</p>
						<div className="mt-1 flex flex-wrap items-center gap-2">
							<h3 className="font-black text-lg uppercase tracking-[0.04em]">
								{variant.name}
							</h3>
							<PokemonFormBadge formKind={variant.formKind} />
						</div>
					</div>
					{isCurrent ? (
						<span className="shrink-0 rounded-full border-[3px] border-black bg-secondary px-2.5 py-1 font-black text-[0.65rem] text-secondary-foreground uppercase tracking-[0.1em] shadow-[0_3px_0_0_rgb(0_0_0)]">
							Actuel
						</span>
					) : null}
				</div>
				<div className="mt-3 flex flex-wrap gap-1.5">
					{variant.types.map((type) => (
						<PokemonTypeChip
							key={`${variant.slug}-${type.key}`}
							className="px-2.5 py-0.5 tracking-[0.1em]"
							type={type}
						/>
					))}
				</div>
			</div>
		</>
	);
}

export default function PokemonVariants({ currentSlug, variants }: Props) {
	if (variants.length <= 1) {
		return null;
	}

	const orderedVariants = [...variants].sort(
		(variantA, variantB) =>
			Number(variantB.isDefault) - Number(variantA.isDefault),
	);

	return (
		<Card className="w-full min-w-0 overflow-hidden rounded-[2rem] border-[3px] border-black bg-card/95 text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
			<Card.Header>
				<h2 className="font-black text-xl uppercase tracking-[0.08em]">
					Formes et variantes
				</h2>
				<Card.Description>
					Consulte chaque variante comme une fiche Pokémon complète.
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{orderedVariants.map((variant) => {
						const isCurrent = variant.slug === currentSlug;
						const className = `flex h-full flex-col gap-4 rounded-[1.6rem] border-[3px] border-black p-4 shadow-[0_5px_0_0_rgb(0_0_0)] ${
							isCurrent
								? "bg-linear-to-br from-warning via-white to-secondary/35"
								: "bg-white focus-visible:outline-3 focus-visible:outline-offset-3"
						}`;

						return (
							<li key={variant.slug}>
								{isCurrent ? (
									<div aria-current="page" className={className}>
										<VariantContent isCurrent variant={variant} />
									</div>
								) : (
									<div className="group relative h-full transition-transform focus-within:-translate-y-1 hover:-translate-y-1 motion-reduce:transition-none">
										<Link
											className={className}
											href={`/pokemon/${variant.slug}`}
										>
											<VariantContent isCurrent={false} variant={variant} />
										</Link>
										<ComparePokemonButton
											className="absolute top-4 right-4 z-10"
											targetName={variant.name}
											targetSlug={variant.slug}
										/>
									</div>
								)}
							</li>
						);
					})}
				</ul>
			</Card.Content>
		</Card>
	);
}
