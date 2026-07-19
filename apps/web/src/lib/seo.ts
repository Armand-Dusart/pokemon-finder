import { normalizePokemonSlug } from "@pokemon-finder/api/pokemon/slug";
import type { Metadata } from "next";

export const SITE_NAME = "Pokémon Finder";
export const SITE_URL = "https://pokemon.solmane.fr";
export const SITE_DESCRIPTION =
	"Trouvez un Pokémon et consultez rapidement ses types, statistiques, faiblesses, résistances et évolutions.";
export const FEATURED_POKEMON_SLUGS = [
	"pikachu",
	"lucario",
	"gardevoir",
	"dragapult",
	"eevee",
	"charizard",
] as const;

export type PokemonSeoIdentity = {
	slug: string;
	name: string;
	imageUrl?: string;
};

function getPokemonPath(slug: string) {
	return `/pokemon/${encodeURIComponent(normalizePokemonSlug(slug))}`;
}

export function formatPokemonName(slug: string) {
	return normalizePokemonSlug(slug)
		.split(/[-_]+/)
		.filter(Boolean)
		.map((part) => `${part.charAt(0).toLocaleUpperCase("fr")}${part.slice(1)}`)
		.join(" ");
}

export function getFallbackPokemonIdentity(slug: string): PokemonSeoIdentity {
	const normalizedSlug = normalizePokemonSlug(slug);

	return {
		slug: normalizedSlug,
		name: formatPokemonName(normalizedSlug),
	};
}

export function buildPokemonMetadata(
	identity: PokemonSeoIdentity,
	options: { indexable?: boolean } = {},
): Metadata {
	const { slug, name, imageUrl } = identity;
	const title = `${name} : types, stats et faiblesses`;
	const description = `Découvrez la fiche de ${name} : types, statistiques, faiblesses, résistances et évolutions.`;
	const url = `${SITE_URL}${getPokemonPath(slug)}`;
	const socialTitle = `${title} | ${SITE_NAME}`;
	const images = imageUrl
		? [{ url: imageUrl, alt: `Illustration officielle de ${name}` }]
		: undefined;

	return {
		title,
		description,
		robots:
			options.indexable === false
				? {
						index: false,
						follow: true,
					}
				: undefined,
		alternates: {
			canonical: url,
		},
		openGraph: {
			title: socialTitle,
			description,
			url,
			siteName: SITE_NAME,
			locale: "fr_FR",
			type: "website",
			images,
		},
		twitter: {
			card: "summary",
			title: socialTitle,
			description,
			images: imageUrl ? [imageUrl] : undefined,
		},
	};
}

export function buildCompareMetadata(
	pokemonA: PokemonSeoIdentity,
	pokemonB: PokemonSeoIdentity,
	options: { indexable?: boolean } = {},
): Metadata {
	const { slug: slugA, name: nameA } = pokemonA;
	const { slug: slugB, name: nameB } = pokemonB;
	const title = `${nameA} vs ${nameB} : comparaison`;
	const description = `Comparez ${nameA} et ${nameB} : statistiques, types, faiblesses et résistances côte à côte.`;
	const canonicalSlugs = [
		normalizePokemonSlug(slugA),
		normalizePokemonSlug(slugB),
	].sort((left, right) => left.localeCompare(right, "fr"));
	const url = `${SITE_URL}/compare/${canonicalSlugs.map(encodeURIComponent).join("/")}`;
	const socialTitle = `${title} | ${SITE_NAME}`;
	const images = [pokemonA, pokemonB]
		.filter((pokemon): pokemon is PokemonSeoIdentity & { imageUrl: string } =>
			Boolean(pokemon.imageUrl),
		)
		.map(({ imageUrl, name }) => ({
			url: imageUrl,
			alt: `Illustration officielle de ${name}`,
		}));

	return {
		title,
		description,
		robots:
			options.indexable === false
				? {
						index: false,
						follow: true,
					}
				: undefined,
		alternates: {
			canonical: url,
		},
		openGraph: {
			title: socialTitle,
			description,
			url,
			siteName: SITE_NAME,
			locale: "fr_FR",
			type: "website",
			images: images.length > 0 ? images : undefined,
		},
		twitter: {
			card: "summary",
			title: socialTitle,
			description,
			images: images.map(({ url: imageUrl }) => imageUrl),
		},
	};
}

export function buildPartialCompareMetadata(
	pokemon: PokemonSeoIdentity,
): Metadata {
	const { slug, name, imageUrl } = pokemon;
	const normalizedSlug = normalizePokemonSlug(slug);
	const title = `Comparer ${name} : choisis un adversaire`;
	const description = `Choisissez un adversaire pour comparer ${name} : statistiques, types, faiblesses et résistances côte à côte.`;
	const url = `${SITE_URL}/compare/${encodeURIComponent(normalizedSlug)}`;
	const socialTitle = `${title} | ${SITE_NAME}`;

	return {
		title,
		description,
		robots: {
			index: false,
			follow: true,
		},
		alternates: {
			canonical: url,
		},
		openGraph: {
			title: socialTitle,
			description,
			url,
			siteName: SITE_NAME,
			locale: "fr_FR",
			type: "website",
			images: imageUrl
				? [{ url: imageUrl, alt: `Illustration officielle de ${name}` }]
				: undefined,
		},
		twitter: {
			card: "summary",
			title: socialTitle,
			description,
			images: imageUrl ? [imageUrl] : undefined,
		},
	};
}
