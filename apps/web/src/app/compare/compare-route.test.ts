import { describe, expect, test } from "bun:test";

import { resolveFullComparisonRoute } from "./compare-route";

const pikachu = { slug: "pikachu", name: "Pikachu" };
const raichu = { slug: "raichu", name: "Raichu" };

describe("resolveFullComparisonRoute", () => {
	test("keeps the requested order while using both canonical slugs", () => {
		expect(
			resolveFullComparisonRoute({
				slugA: "PIKACHU",
				slugB: "raichu",
				lookupA: { status: "fulfilled", value: pikachu },
				lookupB: { status: "fulfilled", value: raichu },
			}),
		).toEqual({ slugA: "pikachu", slugB: "raichu" });
	});

	test("redirects to the one valid Pokémon when the other slug is confirmed invalid", () => {
		expect(
			resolveFullComparisonRoute({
				slugA: "missingno",
				slugB: "PIKACHU",
				lookupA: { status: "fulfilled", value: null },
				lookupB: { status: "fulfilled", value: pikachu },
			}),
		).toEqual({ redirectSlug: "pikachu" });
	});

	test("does not treat an unavailable lookup as an invalid slug", () => {
		expect(
			resolveFullComparisonRoute({
				slugA: "pikachu",
				slugB: "raichu",
				lookupA: { status: "fulfilled", value: pikachu },
				lookupB: { status: "rejected", reason: new Error("upstream") },
			}),
		).toEqual({ slugA: "pikachu", slugB: "raichu" });
	});

	test("keeps the original slugs when neither lookup confirms a valid identity", () => {
		expect(
			resolveFullComparisonRoute({
				slugA: "missing-a",
				slugB: "missing-b",
				lookupA: { status: "fulfilled", value: null },
				lookupB: { status: "fulfilled", value: null },
			}),
		).toEqual({ slugA: "missing-a", slugB: "missing-b" });
	});
});
