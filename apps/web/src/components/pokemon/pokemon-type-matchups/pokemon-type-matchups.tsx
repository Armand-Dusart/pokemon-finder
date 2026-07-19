import { Card } from "@heroui/react";

import PokemonTypeChip from "../pokemon-type-chip";

type Props = {
	matchups: {
		weak: string[];
		resist: string[];
		neutral: string[];
	};
};

function MatchupGroup({
	title,
	description,
	types,
	className,
}: {
	title: string;
	description: string;
	types: string[];
	className: string;
}) {
	return (
		<section
			className={`rounded-[1.5rem] border-[3px] border-black p-5 ${className}`}
		>
			<div className="flex items-start justify-between gap-4">
				<div>
					<h3 className="font-black text-lg uppercase tracking-[0.06em]">
						{title}
					</h3>
					<p className="mt-1 font-semibold text-sm leading-6 opacity-80">
						{description}
					</p>
				</div>
				<span className="shrink-0 font-black text-xs uppercase">
					{types.length} type(s)
				</span>
			</div>
			<div className="mt-4 flex flex-wrap gap-2">
				{types.length > 0 ? (
					types.map((type) => (
						<PokemonTypeChip
							key={`${title}-${type}`}
							className="py-1.5 text-sm"
							type={type}
						/>
					))
				) : (
					<span className="font-bold text-sm">Aucun type notable.</span>
				)}
			</div>
		</section>
	);
}

export default function PokemonTypeMatchups({ matchups }: Props) {
	return (
		<Card className="rounded-[2rem] border-[3px] border-black bg-card text-card-foreground shadow-[0_8px_0_0_rgb(0_0_0)]">
			<Card.Header>
				<h2 className="font-black text-xl uppercase tracking-[0.08em]">
					Forces et vulnérabilités
				</h2>
				<Card.Description>
					Ces affinités de types donnent une tendance ; elles ne remplacent pas
					un calcul de combat complet.
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<div className="grid gap-4 md:grid-cols-2">
					<MatchupGroup
						className="bg-warning text-warning-foreground"
						description="Ces types peuvent lui infliger davantage de dégâts."
						title="Vulnérable à"
						types={matchups.weak}
					/>
					<MatchupGroup
						className="bg-secondary text-secondary-foreground"
						description="Il encaisse généralement mieux les attaques de ces types."
						title="Résiste à"
						types={matchups.resist}
					/>
				</div>
				<p className="mt-4 font-semibold text-muted-foreground text-sm">
					{matchups.neutral.length} type(s) lui infligent des dégâts neutres.
				</p>
			</Card.Content>
		</Card>
	);
}
