"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import PokemonFinderLogo from "./pokemon-finder-logo";
import PokemonSearch from "./pokemon-search";

export default function Header() {
	const pathname = usePathname();
	const isDetailPage =
		pathname.startsWith("/pokemon/") || pathname.startsWith("/compare/");

	return (
		<header className="sticky top-0 z-30 border-black border-b-[3px] bg-background/95 backdrop-blur-md">
			<div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 md:px-6 lg:flex-row lg:items-center xl:px-10">
				<div className="flex min-w-0 items-center gap-4">
					<Link
						className="group flex min-w-0 items-center gap-3 rounded-xl outline-offset-4 focus-visible:outline-3"
						href="/"
					>
						<span className="grid size-11 shrink-0 place-items-center rounded-[1.15rem] border-[3px] border-black bg-card shadow-[0_4px_0_0_rgb(0_0_0)] transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none">
							<PokemonFinderLogo className="size-10 overflow-visible" />
						</span>
						<span className="min-w-0">
							<span className="block truncate font-black text-lg uppercase tracking-[-0.03em] sm:text-xl">
								Pokémon Finder
							</span>
							<span className="hidden font-bold text-muted-foreground text-xs uppercase tracking-[0.12em] sm:block">
								Comprendre en un coup d’œil
							</span>
						</span>
					</Link>
				</div>

				{isDetailPage ? (
					<div className="flex min-w-0 flex-1 items-center gap-3 lg:justify-end">
						<PokemonSearch className="max-w-2xl flex-1" variant="compact" />
					</div>
				) : null}
			</div>
		</header>
	);
}
