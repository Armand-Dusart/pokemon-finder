import { describe, expect, test } from "bun:test";

import { shouldRecordPokemonView } from "./pokemon-view-tracking";

describe("shouldRecordPokemonView", () => {
	test("records a loaded slug only once per mount", () => {
		expect(shouldRecordPokemonView(null, "pikachu")).toBe(true);
		expect(shouldRecordPokemonView("pikachu", "pikachu")).toBe(false);
		expect(shouldRecordPokemonView("pikachu", "evoli")).toBe(true);
	});

	test("does not record before a Pokemon is loaded", () => {
		expect(shouldRecordPokemonView(null, undefined)).toBe(false);
	});
});
