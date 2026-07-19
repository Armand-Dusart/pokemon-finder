import { describe, expect, test } from "bun:test";

import { getComparisonDestination } from "./comparison-opponent-picker";

describe("getComparisonDestination", () => {
	test("rejects selecting the base Pokémon", () => {
		expect(getComparisonDestination("Pikachu", "pikachu")).toBeNull();
	});

	test("encodes both comparison route segments", () => {
		expect(getComparisonDestination("M. Mime", "Évoli")).toBe(
			"/compare/m-mime/evoli",
		);
	});
});
