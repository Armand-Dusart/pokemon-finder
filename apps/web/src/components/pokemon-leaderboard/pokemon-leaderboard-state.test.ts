import { describe, expect, test } from "bun:test";

import { getPokemonLeaderboardState } from "./pokemon-leaderboard-state";

describe("getPokemonLeaderboardState", () => {
	test("selects loading, error, empty and ready states", () => {
		expect(
			getPokemonLeaderboardState({
				isPending: true,
				isError: false,
				entryCount: 0,
			}),
		).toBe("loading");
		expect(
			getPokemonLeaderboardState({
				isPending: false,
				isError: true,
				entryCount: 0,
			}),
		).toBe("error");
		expect(
			getPokemonLeaderboardState({
				isPending: false,
				isError: false,
				entryCount: 0,
			}),
		).toBe("empty");
		expect(
			getPokemonLeaderboardState({
				isPending: false,
				isError: false,
				entryCount: 2,
			}),
		).toBe("ready");
	});
});
