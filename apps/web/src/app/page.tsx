"use client";

import { IconBullseye, IconShield, IconSword } from "nucleo-arcade";

import PokemonLeaderboard from "@/components/pokemon-leaderboard";
import PokemonSearch from "@/components/pokemon-search";

const BENEFITS = [
	{
		icon: IconBullseye,
		title: "Trouve",
		text: "Recherche par nom, numéro ou orthographe approximative.",
		className: "bg-white",
	},
	{
		icon: IconShield,
		title: "Comprends",
		text: "Repère immédiatement les forces et les vulnérabilités.",
		className: "bg-secondary text-secondary-foreground",
	},
	{
		icon: IconSword,
		title: "Compare",
		text: "Mets deux profils face à face sans simulateur complexe.",
		className: "bg-warning text-warning-foreground",
	},
] as const;

export default function Home() {
	return (
		<main
			id="main-content"
			className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 md:px-6 lg:py-12 xl:px-10"
		>
			<section className="relative overflow-hidden rounded-[2rem] border-[3px] border-black bg-card p-5 shadow-[0_10px_0_0_rgb(0_0_0)] sm:p-8 lg:p-12">
				<div
					aria-hidden="true"
					className="absolute -top-20 -right-20 hidden size-64 rounded-full border-[3px] border-black bg-warning/70 sm:block"
				/>
				<div
					aria-hidden="true"
					className="absolute -right-10 bottom-20 hidden size-28 rounded-full border-[3px] border-black bg-secondary/70 sm:block"
				/>

				<div className="relative max-w-4xl">
					<h1 className="text-balance font-black text-4xl uppercase leading-[0.92] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
						Trouve un Pokémon. Comprends ses forces. Compare-le.
					</h1>
					<p className="mt-5 max-w-2xl font-semibold text-base text-muted-foreground leading-7 sm:text-lg">
						Une recherche rapide pour voir l’essentiel : types, statistiques,
						vulnérabilités et évolutions.
					</p>
				</div>

				<div className="relative mt-8 max-w-4xl">
					<PokemonSearch />
				</div>

				<div className="relative mt-10 grid gap-3 border-black border-t-[3px] pt-6 md:grid-cols-3">
					{BENEFITS.map(({ icon: Icon, title, text, className }) => (
						<div
							key={title}
							className={`flex gap-3 rounded-[1.5rem] border-[3px] border-black p-4 ${className}`}
						>
							<Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0" />
							<div>
								<h2 className="font-black uppercase tracking-[0.08em]">
									{title}
								</h2>
								<p className="mt-1 font-semibold text-sm leading-6 opacity-80">
									{text}
								</p>
							</div>
						</div>
					))}
				</div>
			</section>

			<PokemonLeaderboard />
		</main>
	);
}
