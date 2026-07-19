"use client";

import { Spinner } from "@heroui/react";

export default function Loader() {
	return (
		<div
			aria-live="polite"
			className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-12 md:px-6 lg:py-16 xl:px-10"
			role="status"
		>
			<div className="flex min-h-56 w-full max-w-xl flex-col items-center justify-center gap-4 rounded-[2rem] border-[3px] border-black bg-card p-8 text-center text-card-foreground shadow-[0_10px_0_0_rgb(0_0_0)]">
				<Spinner color="warning" size="lg" />
				<div className="space-y-1">
					<p className="font-black text-foreground text-sm uppercase tracking-[0.14em]">
						Chargement
					</p>
					<p className="font-semibold text-muted-foreground text-sm">
						On prépare les données Pokémon.
					</p>
				</div>
			</div>
		</div>
	);
}
