import type { PokemonSeoIdentity } from "@/lib/seo";

type LookupResult = PromiseSettledResult<PokemonSeoIdentity | null>;

type Props = {
	slugA: string;
	slugB: string;
	lookupA: LookupResult;
	lookupB: LookupResult;
};

type ResolvedRoute =
	| {
			redirectSlug: string;
	  }
	| {
			slugA: string;
			slugB: string;
	  };

function getIdentity(result: LookupResult) {
	return result.status === "fulfilled" ? result.value : undefined;
}

export function resolveFullComparisonRoute({
	slugA,
	slugB,
	lookupA,
	lookupB,
}: Props): ResolvedRoute {
	const identityA = getIdentity(lookupA);
	const identityB = getIdentity(lookupB);

	if (identityA && identityB) {
		return { slugA: identityA.slug, slugB: identityB.slug };
	}

	if (identityA && identityB === null) {
		return { redirectSlug: identityA.slug };
	}

	if (identityB && identityA === null) {
		return { redirectSlug: identityB.slug };
	}

	return { slugA, slugB };
}
