import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPokemonSeoIdentity } from "@/lib/pokemon-seo.server";
import {
	buildPokemonMetadata,
	getFallbackPokemonIdentity,
	type PokemonSeoIdentity,
} from "@/lib/seo";

import PokemonPageClient from "./pokemon-page-client";

type Props = {
	params: Promise<{
		slug: string;
	}>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;

	try {
		const identity = await getPokemonSeoIdentity(slug);

		return buildPokemonMetadata(identity ?? getFallbackPokemonIdentity(slug), {
			indexable: Boolean(identity),
		});
	} catch {
		return buildPokemonMetadata(getFallbackPokemonIdentity(slug), {
			indexable: false,
		});
	}
}

export default async function PokemonPage({ params }: Props) {
	const { slug } = await params;
	let identity: PokemonSeoIdentity | null;

	try {
		identity = await getPokemonSeoIdentity(slug);
	} catch {
		return <PokemonPageClient slug={slug} />;
	}

	if (!identity) {
		notFound();
	}

	return <PokemonPageClient slug={identity.slug} />;
}
