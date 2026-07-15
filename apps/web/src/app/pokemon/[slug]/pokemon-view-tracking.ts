import type { QueryClient } from "@tanstack/react-query";

import { orpc } from "@/utils/orpc";

export function shouldRecordPokemonView(
	recordedSlug: string | null,
	loadedSlug: string | undefined,
	querySucceeded: boolean,
) {
	return Boolean(querySucceeded && loadedSlug && recordedSlug !== loadedSlug);
}

export async function invalidatePokemonLeaderboard(
	queryClient: QueryClient,
	result: { recorded: boolean },
) {
	if (!result.recorded) return;

	await queryClient.invalidateQueries({
		exact: true,
		queryKey: orpc.getPokemonLeaderboard.queryKey(),
	});
}
