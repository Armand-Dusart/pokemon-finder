import { describe, expect, test } from "bun:test";

import { shouldRecordPokemonView } from "./pokemon-view-tracking";

describe("shouldRecordPokemonView", () => {
	test("records a loaded slug only once per mount", () => {
		expect(shouldRecordPokemonView(null, "pikachu", true)).toBe(true);
		expect(shouldRecordPokemonView("pikachu", "pikachu", true)).toBe(false);
		expect(shouldRecordPokemonView("pikachu", "evoli", true)).toBe(true);
	});

	test("does not record before a Pokemon is loaded", () => {
		expect(shouldRecordPokemonView(null, undefined, true)).toBe(false);
	});

	test("does not record cached data from an unsuccessful query", () => {
		expect(shouldRecordPokemonView(null, "pikachu", false)).toBe(false);
	});
});
