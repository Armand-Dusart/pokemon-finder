import { describe, expect, test } from "bun:test";
import { QueryClient } from "@tanstack/react-query";

import { orpc } from "@/utils/orpc";

import {
	invalidatePokemonLeaderboard,
	shouldRecordPokemonView,
} from "./pokemon-view-tracking";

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

	test("invalidates the exact leaderboard query after a view is recorded", async () => {
		const queryClient = new QueryClient();
		const leaderboardQueryKey = orpc.getPokemonLeaderboard.queryKey();
		const pokemonQueryKey = orpc.getPokemonBySlug.queryKey({
			input: { slug: "pikachu" },
		});
		queryClient.setQueryData(leaderboardQueryKey, []);
		queryClient.setQueryData(pokemonQueryKey, {
			identity: { slug: "pikachu" },
		});

		expect(
			queryClient.getQueryCache().find({
				exact: true,
				queryKey: leaderboardQueryKey,
			})?.state.isInvalidated,
		).toBe(false);

		await invalidatePokemonLeaderboard(queryClient, { recorded: true });

		expect(
			queryClient.getQueryCache().find({
				exact: true,
				queryKey: leaderboardQueryKey,
			})?.state.isInvalidated,
		).toBe(true);
		expect(
			queryClient.getQueryCache().find({
				exact: true,
				queryKey: pokemonQueryKey,
			})?.state.isInvalidated,
		).toBe(false);
	});

	test("keeps the leaderboard cache valid when no view was recorded", async () => {
		const queryClient = new QueryClient();
		const leaderboardQueryKey = orpc.getPokemonLeaderboard.queryKey();
		queryClient.setQueryData(leaderboardQueryKey, []);

		await invalidatePokemonLeaderboard(queryClient, { recorded: false });

		expect(
			queryClient.getQueryCache().find({
				exact: true,
				queryKey: leaderboardQueryKey,
			})?.state.isInvalidated,
		).toBe(false);
	});
});
