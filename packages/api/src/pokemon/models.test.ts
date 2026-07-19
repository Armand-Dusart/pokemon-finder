import { describe, expect, test } from "bun:test";

import {
	pokemonEvolutionSchema,
	pokemonLeaderboardEntrySchema,
} from "./models";

describe("pokemonLeaderboardEntrySchema", () => {
	test("accepts a ranked Pokemon with a non-negative view count", () => {
		expect(
			pokemonLeaderboardEntrySchema.parse({
				slug: "pikachu",
				name: "Pikachu",
				imageUrl: "https://example.com/pikachu.png",
				types: [{ key: "electric", label: "Électrik" }],
				formKind: "standard",
				viewCount: 12,
			}),
		).toMatchObject({ slug: "pikachu", viewCount: 12 });
	});

	test("rejects a negative view count", () => {
		expect(() =>
			pokemonLeaderboardEntrySchema.parse({
				slug: "pikachu",
				name: "Pikachu",
				imageUrl: "https://example.com/pikachu.png",
				types: [{ key: "electric", label: "Électrik" }],
				formKind: "standard",
				viewCount: -1,
			}),
		).toThrow();
	});
});

describe("pokemonEvolutionSchema", () => {
	test("accepts an evolution stage with its parent relationship", () => {
		expect(
			pokemonEvolutionSchema.parse({
				slug: "gardevoir",
				name: "Gardevoir",
				imageUrl: "https://example.com/gardevoir.png",
				types: [{ key: "psychic", label: "Psy" }],
				formKind: "standard",
				stage: 3,
				parentSlug: "kirlia",
			}),
		).toMatchObject({
			slug: "gardevoir",
			stage: 3,
			parentSlug: "kirlia",
		});
	});

	test("rejects an evolution without stage metadata", () => {
		expect(() =>
			pokemonEvolutionSchema.parse({
				slug: "gardevoir",
				name: "Gardevoir",
				imageUrl: "https://example.com/gardevoir.png",
				types: [{ key: "psychic", label: "Psy" }],
				formKind: "standard",
				parentSlug: "kirlia",
			}),
		).toThrow();
	});
});
