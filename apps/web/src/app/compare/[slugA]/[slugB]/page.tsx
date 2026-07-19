import type { Metadata } from "next";
import { redirect } from "next/navigation";

import ComparePageClient from "@/app/compare/compare-page-client";
import { resolveFullComparisonRoute } from "@/app/compare/compare-route";
import { getPokemonSeoIdentity } from "@/lib/pokemon-seo.server";
import { buildCompareMetadata, getFallbackPokemonIdentity } from "@/lib/seo";

type Props = {
	params: Promise<{
		slugA: string;
		slugB: string;
	}>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slugA, slugB } = await params;
	const results = await Promise.allSettled([
		getPokemonSeoIdentity(slugA),
		getPokemonSeoIdentity(slugB),
	]);
	const pokemonA =
		results[0].status === "fulfilled" && results[0].value
			? results[0].value
			: getFallbackPokemonIdentity(slugA);
	const pokemonB =
		results[1].status === "fulfilled" && results[1].value
			? results[1].value
			: getFallbackPokemonIdentity(slugB);
	const indexable = results.every(
		(result) => result.status === "fulfilled" && Boolean(result.value),
	);

	return buildCompareMetadata(pokemonA, pokemonB, { indexable });
}

export default async function ComparePage({ params }: Props) {
	const { slugA, slugB } = await params;
	const results = await Promise.allSettled([
		getPokemonSeoIdentity(slugA),
		getPokemonSeoIdentity(slugB),
	]);
	const resolution = resolveFullComparisonRoute({
		slugA,
		slugB,
		lookupA: results[0],
		lookupB: results[1],
	});

	if ("redirectSlug" in resolution) {
		redirect(`/compare/${encodeURIComponent(resolution.redirectSlug)}`);
	}

	return (
		<ComparePageClient slugA={resolution.slugA} slugB={resolution.slugB} />
	);
}
