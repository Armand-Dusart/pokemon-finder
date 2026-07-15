export function shouldRecordPokemonView(
	recordedSlug: string | null,
	loadedSlug: string | undefined,
) {
	return Boolean(loadedSlug && recordedSlug !== loadedSlug);
}
