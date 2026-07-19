import { describe, expect, test } from "bun:test";
import type { PokemonSearchResult } from "@pokemon-finder/api/pokemon/models";
import { renderToStaticMarkup } from "react-dom/server";

import {
	CompactSearchSuggestions,
	getNextSuggestionIndex,
} from "./compact-search-suggestions";

const results: PokemonSearchResult[] = [
	{
		slug: "pikachu",
		name: "Pikachu",
		imageUrl: "https://example.com/pikachu.png",
		types: [{ key: "electric", label: "Électrik" }],
		formKind: "standard",
	},
	{
		slug: "raichu",
		name: "Raichu",
		imageUrl: "https://example.com/raichu.png",
		types: [{ key: "electric", label: "Électrik" }],
		formKind: "standard",
	},
];

describe("CompactSearchSuggestions", () => {
	test("renders compact linked options without comparison actions", () => {
		const html = renderToStaticMarkup(
			<CompactSearchSuggestions
				activeIndex={0}
				isLoading={false}
				results={results}
				onSelect={() => undefined}
			/>,
		);

		expect(html).toContain('role="listbox"');
		expect(html.match(/role="option"/g)).toHaveLength(2);
		expect(html).toContain('href="/pokemon/pikachu"');
		expect(html).toContain('aria-selected="true"');
		expect(html).not.toContain("Comparer");
		expect(html).not.toContain("shadow-none");
	});
});

describe("getNextSuggestionIndex", () => {
	test("wraps keyboard navigation through the available suggestions", () => {
		expect(getNextSuggestionIndex(-1, 2, 1)).toBe(0);
		expect(getNextSuggestionIndex(0, 2, 1)).toBe(1);
		expect(getNextSuggestionIndex(1, 2, 1)).toBe(0);
		expect(getNextSuggestionIndex(0, 2, -1)).toBe(1);
		expect(getNextSuggestionIndex(-1, 2, -1)).toBe(1);
		expect(getNextSuggestionIndex(0, 0, 1)).toBe(-1);
	});
});
