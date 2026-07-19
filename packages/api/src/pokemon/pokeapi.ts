import type {
	PersistedPokemon,
	PokemonFormKind,
	PokemonSearchResult,
	PokemonStats,
	PokemonTypeKey,
	PokemonVariant,
} from "./models";
import { normalizePokemonSlug } from "./slug";
import { computeTypeMatchups, getFrenchTypeLabel } from "./type-chart";

const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2";

type NamedApiResource = {
	name: string;
	url: string;
};

type PokeApiPokemonResponse = {
	id: number;
	name: string;
	sprites: {
		front_default: string | null;
		other?: {
			["official-artwork"]?: {
				front_default: string | null;
			};
		};
	};
	species: NamedApiResource;
	stats: Array<{
		base_stat: number;
		stat: NamedApiResource;
	}>;
	types: Array<{
		slot: number;
		type: NamedApiResource;
	}>;
};

type PokeApiSpeciesResponse = {
	id: number;
	name: string;
	names: Array<{
		language: NamedApiResource;
		name: string;
	}>;
	evolution_chain: {
		url: string;
	};
	varieties: Array<{
		is_default: boolean;
		pokemon: NamedApiResource;
	}>;
};

type PokeApiSpeciesListResponse = {
	results: NamedApiResource[];
};

type PokeApiEvolutionChainResponse = {
	chain: PokeApiEvolutionNode;
};

type PokeApiEvolutionNode = {
	species: NamedApiResource;
	evolves_to: PokeApiEvolutionNode[];
};

type PokeApiPokemonFormResponse = {
	form_name: string;
	is_mega: boolean;
	names: Array<{
		language: NamedApiResource;
		name: string;
	}>;
	form_names: Array<{
		language: NamedApiResource;
		name: string;
	}>;
};

type EvolutionRelation = {
	slug: string;
	stage: number;
	parentSlug: string | null;
};

type PokemonCard = {
	slug: string;
	nameFr: string;
	nameEn: string;
	imageUrl: string;
	types: PokemonTypeKey[];
	formKind: PokemonFormKind;
};

export type PokemonSeoIdentity = {
	slug: string;
	name: string;
	imageUrl: string;
};

type PokemonFormMetadata = {
	kind: PokemonFormKind;
	formName: string;
	names: PokeApiPokemonFormResponse["names"];
	formNames: PokeApiPokemonFormResponse["form_names"];
};

const REGIONAL_FORM_LABELS: Record<string, string> = {
	alola: "Forme d’Alola",
	galar: "Forme de Galar",
	hisui: "Forme de Hisui",
	paldea: "Forme de Paldea",
};

function getOfficialArtwork(pokemon: PokeApiPokemonResponse) {
	return (
		pokemon.sprites.other?.["official-artwork"]?.front_default ??
		pokemon.sprites.front_default ??
		"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/0.png"
	);
}

export function extractFrenchName(
	names: PokeApiSpeciesResponse["names"],
	fallbackName: string,
) {
	return extractLocalizedName(names, "fr", fallbackName);
}

function extractLocalizedName(
	names: PokeApiSpeciesResponse["names"],
	language: string,
	fallbackName: string,
) {
	return names.find((entry) => entry.language.name === language)?.name ?? fallbackName;
}

function mapPokemonTypes(types: PokeApiPokemonResponse["types"]) {
	return [...types]
		.sort((a, b) => a.slot - b.slot)
		.map((entry) => entry.type.name as PokemonTypeKey);
}

function mapPokemonStats(stats: PokeApiPokemonResponse["stats"]): PokemonStats {
	const byName = new Map(
		stats.map((entry) => [entry.stat.name, entry.base_stat]),
	);

	return {
		hp: byName.get("hp") ?? 0,
		attack: byName.get("attack") ?? 0,
		defense: byName.get("defense") ?? 0,
		specialAttack: byName.get("special-attack") ?? 0,
		specialDefense: byName.get("special-defense") ?? 0,
		speed: byName.get("speed") ?? 0,
	};
}

function getFormKindFromSlug(slug: string): PokemonFormKind {
	return slug.endsWith("-primal") ? "primal" : "standard";
}

function getFormSuffix(
	speciesSlug: string,
	pokemonSlug: string,
	formKind: Exclude<PokemonFormKind, "standard">,
) {
	const marker = formKind === "mega" ? `${speciesSlug}-mega` : speciesSlug;
	return pokemonSlug
		.slice(marker.length)
		.replace(/^-/, "")
		.toUpperCase();
}

function buildLocalizedFormName(
	baseName: string,
	speciesSlug: string,
	pokemonSlug: string,
	formMetadata: PokemonFormMetadata,
	language: string,
	localizedFormName?: string,
) {
	if (localizedFormName) {
		return localizedFormName;
	}

	if (formMetadata.kind === "primal") {
		return `Primo-${baseName}`;
	}

	if (formMetadata.kind === "mega") {
		const suffix = getFormSuffix(speciesSlug, pokemonSlug, formMetadata.kind);
		return `Méga-${baseName}${suffix ? ` ${suffix}` : ""}`;
	}

	const localizedLabel = extractLocalizedName(
		formMetadata.formNames,
		language,
		"",
	);
	const formName =
		formMetadata.formName ||
		pokemonSlug.slice(speciesSlug.length).replace(/^-/, "");
	const regionLabel = REGIONAL_FORM_LABELS[formName];

	if (regionLabel) {
		return `${baseName} ${regionLabel}`;
	}

	const label = localizedLabel || humanizeFormName(formName);
	return label ? `${baseName} (${label})` : baseName;
}

function humanizeFormName(formName: string) {
	return formName
		.split("-")
		.filter(Boolean)
		.map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
		.join(" ");
}

function getFormLabel(formMetadata: PokemonFormMetadata) {
	if (formMetadata.kind === "mega") return "Méga-Évolution";
	if (formMetadata.kind === "primal") return "Réversion Primo";

	const localizedLabel = extractLocalizedName(
		formMetadata.formNames,
		"fr",
		"",
	);
	return (
		REGIONAL_FORM_LABELS[formMetadata.formName] ||
		localizedLabel ||
		humanizeFormName(formMetadata.formName) ||
		"Variante"
	);
}

export function flattenEvolutionChain(
	node: PokeApiEvolutionNode,
	parentSlug: string | null = null,
	stage = 1,
	result: EvolutionRelation[] = [],
) {
	result.push({
		slug: node.species.name,
		stage,
		parentSlug,
	});

	for (const next of node.evolves_to) {
		flattenEvolutionChain(next, node.species.name, stage + 1, result);
	}

	return result;
}

let pokemonNameIndexPromise: Promise<Map<string, string>> | null = null;

async function fetchFromPokeApi<T>(path: string) {
	const response = await fetch(`${POKEAPI_BASE_URL}${path}`, {
		headers: {
			Accept: "application/json",
		},
		next: {
			revalidate: 60 * 60 * 24,
		},
	});

	if (response.status === 404) {
		return null;
	}

	if (!response.ok) {
		throw new Error(`PokeAPI request failed with status ${response.status}`);
	}

	return (await response.json()) as T;
}

async function fetchPokemonResource(slug: string) {
	return fetchFromPokeApi<PokeApiPokemonResponse>(`/pokemon/${slug}`);
}

async function fetchPokemonFormResource(slug: string) {
	return fetchFromPokeApi<PokeApiPokemonFormResponse>(`/pokemon-form/${slug}`);
}

async function fetchSpeciesListResource() {
	return fetchFromPokeApi<PokeApiSpeciesListResponse>(
		"/pokemon-species?limit=2000",
	);
}

async function fetchSpeciesResource(url: string) {
	const response = await fetch(url, {
		headers: {
			Accept: "application/json",
		},
		next: {
			revalidate: 60 * 60 * 24,
		},
	});

	if (!response.ok) {
		throw new Error(
			`PokeAPI species request failed with status ${response.status}`,
		);
	}

	return (await response.json()) as PokeApiSpeciesResponse;
}

async function fetchEvolutionChainResource(url: string) {
	const response = await fetch(url, {
		headers: {
			Accept: "application/json",
		},
		next: {
			revalidate: 60 * 60 * 24,
		},
	});

	if (!response.ok) {
		throw new Error(
			`PokeAPI evolution chain request failed with status ${response.status}`,
		);
	}

	return (await response.json()) as PokeApiEvolutionChainResponse;
}

async function getPokemonFormMetadata(
	slug: string,
	speciesSlug?: string,
): Promise<PokemonFormMetadata> {
	const slugKind = getFormKindFromSlug(slug);

	if (speciesSlug && slug === speciesSlug) {
		return { kind: "standard", formName: "", names: [], formNames: [] };
	}

	const form = await fetchPokemonFormResource(slug);
	return {
		kind:
			slugKind === "primal"
				? "primal"
				: form?.is_mega
					? "mega"
					: "standard",
		formName: form?.form_name ?? "",
		names: form?.names ?? [],
		formNames: form?.form_names ?? [],
	};
}

async function fetchPokemonCard(
	nameOrSlug: string,
	knownFormMetadata?: PokemonFormMetadata,
): Promise<PokemonCard | null> {
	const pokemon = await fetchPokemonResource(nameOrSlug);

	if (!pokemon) {
		return null;
	}

	const species = await fetchSpeciesResource(pokemon.species.url);
	const types = mapPokemonTypes(pokemon.types);
	const formMetadata =
		knownFormMetadata ??
		(await getPokemonFormMetadata(pokemon.name, species.name));
	const formKind = formMetadata.kind;
	const isBaseForm = formKind === "standard" && !formMetadata.formName;
	const baseNameFr = extractFrenchName(species.names, species.name);
	const baseNameEn = extractLocalizedName(
		species.names,
		"en",
		species.name,
	);

	return {
		slug: pokemon.name,
		nameFr:
			isBaseForm
				? baseNameFr
				: buildLocalizedFormName(
						baseNameFr,
						species.name,
						pokemon.name,
						formMetadata,
						"fr",
						extractLocalizedName(formMetadata.names, "fr", ""),
					),
		nameEn:
			isBaseForm
				? baseNameEn
				: buildLocalizedFormName(
						baseNameEn,
						species.name,
						pokemon.name,
						formMetadata,
						"en",
						extractLocalizedName(formMetadata.names, "en", ""),
					),
		imageUrl: getOfficialArtwork(pokemon),
		types,
		formKind,
	};
}

async function buildPokemonNameIndex() {
	const speciesList = await fetchSpeciesListResource();

	if (!speciesList) {
		return new Map<string, string>();
	}

	const index = new Map<string, string>();
	const chunkSize = 24;

	for (let start = 0; start < speciesList.results.length; start += chunkSize) {
		const chunk = speciesList.results.slice(start, start + chunkSize);
		const entries = await Promise.all(
			chunk.map(async (species) => {
				const details = await fetchSpeciesResource(species.url);

				return {
					slug: species.name,
					names: details.names,
					varieties: details.varieties,
				};
			}),
		);

		for (const entry of entries) {
			index.set(normalizePokemonSlug(entry.slug), entry.slug);

			for (const localizedName of entry.names) {
				index.set(normalizePokemonSlug(localizedName.name), entry.slug);
			}

			const speciesNameFr = extractFrenchName(entry.names, entry.slug);
			const speciesNameEn = extractLocalizedName(
				entry.names,
				"en",
				entry.slug,
			);

			for (const variety of entry.varieties) {
				if (variety.is_default) continue;

				const formMetadata = await getPokemonFormMetadata(
					variety.pokemon.name,
					entry.slug,
				);

				index.set(normalizePokemonSlug(variety.pokemon.name), variety.pokemon.name);
				index.set(
					normalizePokemonSlug(
						buildLocalizedFormName(
							speciesNameFr,
							entry.slug,
							variety.pokemon.name,
							formMetadata,
							"fr",
							extractLocalizedName(formMetadata.names, "fr", ""),
						),
					),
					variety.pokemon.name,
				);
				index.set(
					normalizePokemonSlug(
						buildLocalizedFormName(
							speciesNameEn,
							entry.slug,
							variety.pokemon.name,
							formMetadata,
							"en",
							extractLocalizedName(formMetadata.names, "en", ""),
						),
					),
					variety.pokemon.name,
				);
			}
		}
	}

	return index;
}

async function getPokemonNameIndex() {
	if (!pokemonNameIndexPromise) {
		pokemonNameIndexPromise = buildPokemonNameIndex();
	}

	return pokemonNameIndexPromise;
}

export async function resolvePokemonSlug(query: string) {
	const normalizedQuery = normalizePokemonSlug(query);
	const pokemonNameIndex = await getPokemonNameIndex();

	return pokemonNameIndex.get(normalizedQuery) ?? normalizedQuery;
}

export function resetPokeApiCachesForTests() {
	pokemonNameIndexPromise = null;
}

async function fetchPokemonCardByQuery(query: string) {
	const normalizedSlug = normalizePokemonSlug(query);
	let result = await fetchPokemonCard(normalizedSlug);

	if (!result) {
		const resolvedSlug = await resolvePokemonSlug(query);

		if (resolvedSlug !== normalizedSlug) {
			result = await fetchPokemonCard(resolvedSlug);
		}
	}

	if (!result) {
		return null;
	}

	return result;
}

export async function fetchPokemonSeoIdentity(
	query: string,
): Promise<PokemonSeoIdentity | null> {
	const result = await fetchPokemonCardByQuery(query);

	if (!result) {
		return null;
	}

	return {
		slug: result.slug,
		name: result.nameFr || result.nameEn,
		imageUrl: result.imageUrl,
	};
}

export function toPokemonSearchResult(input: {
	slug: string;
	nameFr: string;
	nameEn: string;
	imageUrl: string;
	types: PokemonTypeKey[];
	formKind: PokemonFormKind;
}): PokemonSearchResult {
	return {
		slug: input.slug,
		name: input.nameFr || input.nameEn,
		imageUrl: input.imageUrl,
		formKind: input.formKind,
		types: input.types.map((type) => ({
			key: type,
			label: getFrenchTypeLabel(type),
		})),
	};
}

export async function fetchPokemonVariants(
	slug: string,
): Promise<PokemonVariant[]> {
	const normalizedSlug = normalizePokemonSlug(slug);
	let pokemon = await fetchPokemonResource(normalizedSlug);

	if (!pokemon) {
		const resolvedSlug = await resolvePokemonSlug(slug);
		pokemon = await fetchPokemonResource(resolvedSlug);
	}

	if (!pokemon) {
		return [];
	}

	const species = await fetchSpeciesResource(pokemon.species.url);
	const variants = await Promise.all(
		species.varieties.map(async (variety) => {
			const formMetadata = await getPokemonFormMetadata(
				variety.pokemon.name,
				species.name,
			);
			const card = await fetchPokemonCard(
				variety.pokemon.name,
				formMetadata,
			);

			if (!card) {
				return null;
			}

			return {
				...toPokemonSearchResult(card),
				formLabel: variety.is_default
					? "Forme standard"
					: getFormLabel(formMetadata),
				isDefault: variety.is_default,
			};
		}),
	);

	return variants.filter(
		(variant): variant is PokemonVariant => Boolean(variant),
	);
}

export const pokeApiProvider = {
	async searchPokemon(query: string) {
		const result = await fetchPokemonCardByQuery(query);
		return result ? toPokemonSearchResult(result) : null;
	},

	async fetchPokemon(slug: string): Promise<PersistedPokemon | null> {
		const normalizedSlug = normalizePokemonSlug(slug);
		let pokemon = await fetchPokemonResource(normalizedSlug);

		if (!pokemon) {
			const resolvedSlug = await resolvePokemonSlug(slug);

			if (resolvedSlug !== normalizedSlug) {
				pokemon = await fetchPokemonResource(resolvedSlug);
			}
		}

		if (!pokemon) {
			return null;
		}

		const species = await fetchSpeciesResource(pokemon.species.url);
		const evolutionChain = await fetchEvolutionChainResource(
			species.evolution_chain.url,
		);
		const types = mapPokemonTypes(pokemon.types);
		const formMetadata = await getPokemonFormMetadata(
			pokemon.name,
			species.name,
		);
		const formKind = formMetadata.kind;
		const isBaseForm = formKind === "standard" && !formMetadata.formName;
		const baseNameFr = extractFrenchName(species.names, species.name);
		const baseNameEn = extractLocalizedName(
			species.names,
			"en",
			species.name,
		);
		const evolutionRelations = flattenEvolutionChain(evolutionChain.chain);
		const evolutionGroups = await Promise.all(
			evolutionRelations.map(async (evolution) => {
				const card = await fetchPokemonCard(evolution.slug);

				if (!card) {
					return [];
				}

				return [{
					...card,
					stage: evolution.stage,
					parentSlug: evolution.parentSlug,
				}];
			}),
		);
		const evolutionCards = evolutionGroups.flat();

		return {
			slug: pokemon.name,
			pokedexNumber: species.id,
			nameFr:
				isBaseForm
					? baseNameFr
					: buildLocalizedFormName(
							baseNameFr,
							species.name,
							pokemon.name,
							formMetadata,
							"fr",
							extractLocalizedName(formMetadata.names, "fr", ""),
						),
			nameEn:
				isBaseForm
					? baseNameEn
					: buildLocalizedFormName(
							baseNameEn,
							species.name,
							pokemon.name,
							formMetadata,
							"en",
							extractLocalizedName(formMetadata.names, "en", ""),
						),
			imageUrl: getOfficialArtwork(pokemon),
			types,
			formKind,
			stats: mapPokemonStats(pokemon.stats),
			evolutions: evolutionCards,
			matchups: computeTypeMatchups(types),
		};
	},
	fetchPokemonVariants,
};
