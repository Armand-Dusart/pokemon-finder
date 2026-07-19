import { describe, expect, test } from "bun:test";

import {
	buildCompareMetadata,
	buildPartialCompareMetadata,
	buildPokemonMetadata,
	formatPokemonName,
	getFallbackPokemonIdentity,
	SITE_URL,
} from "./seo";

describe("formatPokemonName", () => {
	test("transforme un slug Pokémon en nom lisible", () => {
		expect(formatPokemonName("mr-mime")).toBe("Mr Mime");
		expect(formatPokemonName("charizard-mega-x")).toBe("Charizard Mega X");
	});

	test("réutilise la normalisation applicative pour les canonicals de secours", () => {
		expect(getFallbackPokemonIdentity("Évoli")).toMatchObject({
			slug: "evoli",
			name: "Evoli",
		});
		expect(getFallbackPokemonIdentity("Nidoran♀").slug).toBe("nidoran-f");
		expect(getFallbackPokemonIdentity("Type: Null").slug).toBe("type-null");
	});
});

describe("buildPokemonMetadata", () => {
	test("génère une fiche indexable avec une URL canonique absolue", () => {
		const metadata = buildPokemonMetadata({
			slug: "mr-mime",
			name: "M. Mime",
			imageUrl: "https://example.com/mr-mime.png",
		});

		expect(metadata.title).toBe("M. Mime : types, stats et faiblesses");
		expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/pokemon/mr-mime`);
		expect(metadata.openGraph).toMatchObject({
			title: "M. Mime : types, stats et faiblesses | Pokémon Finder",
			url: `${SITE_URL}/pokemon/mr-mime`,
			type: "website",
			images: [
				{
					url: "https://example.com/mr-mime.png",
					alt: "Illustration officielle de M. Mime",
				},
			],
		});
		expect(metadata.twitter).toMatchObject({
			card: "summary",
			title: "M. Mime : types, stats et faiblesses | Pokémon Finder",
			images: ["https://example.com/mr-mime.png"],
		});
	});
});

describe("buildCompareMetadata", () => {
	test("normalise le canonical pour éviter les comparaisons inversées en doublon", () => {
		const metadata = buildCompareMetadata(
			{
				slug: "pikachu",
				name: "Pikachu",
				imageUrl: "https://example.com/pikachu.png",
			},
			{
				slug: "bulbasaur",
				name: "Bulbizarre",
				imageUrl: "https://example.com/bulbasaur.png",
			},
		);

		expect(metadata.title).toBe("Pikachu vs Bulbizarre : comparaison");
		expect(metadata.alternates?.canonical).toBe(
			`${SITE_URL}/compare/bulbasaur/pikachu`,
		);
		expect(metadata.openGraph).toMatchObject({
			title: "Pikachu vs Bulbizarre : comparaison | Pokémon Finder",
			url: `${SITE_URL}/compare/bulbasaur/pikachu`,
			type: "website",
		});
	});

	test("empêche l’indexation d’une comparaison incomplète", () => {
		const metadata = buildCompareMetadata(
			getFallbackPokemonIdentity("missingno"),
			getFallbackPokemonIdentity("pikachu"),
			{ indexable: false },
		);

		expect(metadata.robots).toEqual({
			index: false,
			follow: true,
		});
	});
});

describe("buildPartialCompareMetadata", () => {
	test("décrit le choix d’un adversaire sans autoriser l’indexation", () => {
		const metadata = buildPartialCompareMetadata({
			slug: "mr-mime",
			name: "M. Mime",
		});

		expect(metadata.title).toBe("Comparer M. Mime : choisis un adversaire");
		expect(metadata.description).toBe(
			"Choisissez un adversaire pour comparer M. Mime : statistiques, types, faiblesses et résistances côte à côte.",
		);
		expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/compare/mr-mime`);
		expect(metadata.robots).toEqual({
			index: false,
			follow: true,
		});
	});
});
