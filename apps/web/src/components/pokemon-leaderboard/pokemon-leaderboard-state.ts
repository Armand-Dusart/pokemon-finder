type LeaderboardStateInput = {
	isPending: boolean;
	isError: boolean;
	entryCount: number;
};

export function getPokemonLeaderboardState(input: LeaderboardStateInput) {
	if (input.isPending) return "loading" as const;
	if (input.isError) return "error" as const;
	if (input.entryCount === 0) return "empty" as const;
	return "ready" as const;
}
