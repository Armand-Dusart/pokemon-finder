import { Card } from "@heroui/react";

import PokemonTypeChip from "@/components/pokemon/pokemon-type-chip";

import type { ComparedPokemon } from "./types";

type Props = {
	left: ComparedPokemon;
	right: ComparedPokemon;
};

function TypeList({ types }: { types: string[] }) {
	return (
		<div className="flex flex-wrap gap-2">
			{types.length > 0 ? (
				types.map((type) => <PokemonTypeChip key={type} type={type} />)
			) : (
				<span className="font-bold text-sm">Aucun type notable.</span>
			)}
		</div>
	);
}

function PokemonMatchups({
	pokemon,
	className,
}: {
	pokemon: ComparedPokemon;
	className: string;
}) {
	return (
		<section
			className={`rounded-[1.5rem] border-[3px] border-black p-5 ${className}`}
		>
			<h3 className="font-black text-2xl uppercase tracking-[-0.02em]">
				{pokemon.identity.name}
			</h3>
			<div className="mt-5 grid gap-5">
				<div>
					<h4 className="mb-2 font-black text-sm uppercase tracking-[0.08em]">
						Vulnérable à
					</h4>
					<TypeList types={pokemon.matchups.weak} />
				</div>
				<div>
					<h4 className="mb-2 font-black text-sm uppercase tracking-[0.08em]">
						Résiste à
					</h4>
					<TypeList types={pokemon.matchups.resist} />
				</div>
			</div>
		</section>
	);
}

export default function ComparisonMatchups({ left, right }: Props) {
	return (
		<Card className="rounded-[2rem] border-[3px] border-black bg-card text-card-foreground shadow-[0_8px_0_0_rgb(0_0_0)]">
			<Card.Header>
				<h2 className="font-black text-xl uppercase tracking-[0.08em]">
					Affinités de types
				</h2>
				<Card.Description>
					Compare les principales zones de risque et de résistance des deux
					profils.
				</Card.Description>
			</Card.Header>
			<Card.Content className="grid gap-4 md:grid-cols-2">
				<PokemonMatchups
					className="bg-warning text-warning-foreground"
					pokemon={left}
				/>
				<PokemonMatchups
					className="bg-secondary text-secondary-foreground"
					pokemon={right}
				/>
			</Card.Content>
		</Card>
	);
}
