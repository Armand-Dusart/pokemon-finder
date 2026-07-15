export function shouldRecordPokemonView(
	recordedSlug: string | null,
	loadedSlug: string | undefined,
	querySucceeded: boolean,
) {
	return Boolean(querySucceeded && loadedSlug && recordedSlug !== loadedSlug);
}
