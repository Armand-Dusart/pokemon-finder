import { describe, expect, test } from "bun:test";
import type { PokemonSearchResult } from "@pokemon-finder/api/pokemon/models";
import {
	Children,
	isValidElement,
	type ReactElement,
	type ReactNode,
} from "react";
import { renderToStaticMarkup } from "react-dom/server";

import ComparePokemonButton from "@/components/compare-pokemon-button";
import { setMockPathname } from "@/test-helpers/mock-pathname.test";

const { CompactSearchSuggestions, getNextSuggestionIndex } = await import(
	"./compact-search-suggestions"
);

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

function findElement<T extends object>(
	node: ReactNode,
	predicate: (element: ReactElement) => boolean,
): ReactElement<T> | null {
	if (!isValidElement<{ children?: ReactNode }>(node)) {
		return null;
	}

	if (predicate(node)) {
		return node as ReactElement<T>;
	}

	for (const child of Children.toArray(node.props.children)) {
		const result = findElement<T>(child, predicate);
		if (result) {
			return result;
		}
	}

	return null;
}

describe("CompactSearchSuggestions", () => {
	test("renders separate fiche and comparison links for each suggestion", () => {
		setMockPathname("/pokemon/pikachu");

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
		expect(html).toContain('href="/compare/pikachu"');
		expect(html).toContain('href="/compare/pikachu/raichu"');
		expect(html).toContain('aria-label="Comparer Pikachu"');
		expect(html).toContain('aria-selected="true"');
		expect(html).not.toContain("shadow-none");
	});

	test("closes the menu when a comparison link is followed", () => {
		setMockPathname("/pokemon/pikachu");

		let selectionCount = 0;
		const suggestions = CompactSearchSuggestions({
			activeIndex: 0,
			isLoading: false,
			results,
			onSelect: () => {
				selectionCount += 1;
			},
		});
		const comparisonButton = findElement<{ onNavigate?: () => void }>(
			suggestions,
			(element) => element.type === ComparePokemonButton,
		);

		expect(comparisonButton).not.toBeNull();
		comparisonButton?.props.onNavigate?.();
		expect(selectionCount).toBe(1);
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
