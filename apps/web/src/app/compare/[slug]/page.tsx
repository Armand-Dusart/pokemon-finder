import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ComparePageClient from "@/app/compare/compare-page-client";
import { getPokemonSeoIdentity } from "@/lib/pokemon-seo.server";
import {
	buildPartialCompareMetadata,
	getFallbackPokemonIdentity,
	type PokemonSeoIdentity,
} from "@/lib/seo";

type Props = {
	params: Promise<{
		slug: string;
	}>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	let identity: PokemonSeoIdentity | null;

	try {
		identity = await getPokemonSeoIdentity(slug);
	} catch {
		identity = null;
	}

	return buildPartialCompareMetadata(
		identity ?? getFallbackPokemonIdentity(slug),
	);
}

export default async function PartialComparePage({ params }: Props) {
	const { slug } = await params;
	let identity: PokemonSeoIdentity | null;

	try {
		identity = await getPokemonSeoIdentity(slug);
	} catch {
		return <ComparePageClient slugA={slug} />;
	}

	if (!identity) {
		notFound();
	}

	return <ComparePageClient slugA={identity.slug} />;
}
