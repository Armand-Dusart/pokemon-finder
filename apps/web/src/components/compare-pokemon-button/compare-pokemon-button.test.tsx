import { describe, expect, test } from "bun:test";
import { Children, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { setMockPathname } from "@/test-helpers/mock-pathname.test";

setMockPathname("/pokemon/pikachu");

const { default: ComparePokemonButton, getComparisonHref } = await import(
	"./compare-pokemon-button"
);

describe("getComparisonHref", () => {
	test("builds a two-Pokémon comparison from an exact detail route", () => {
		expect(getComparisonHref("/pokemon/pikachu", "raichu")).toBe(
			"/compare/pikachu/raichu",
		);
	});

	test("builds a single-Pokémon comparison outside a detail route", () => {
		expect(getComparisonHref("/", "raichu")).toBe("/compare/raichu");
		expect(getComparisonHref("/compare/pikachu/raichu", "eevee")).toBe(
			"/compare/eevee",
		);
	});

	test("omits a duplicate Pokémon from a detail-route comparison", () => {
		expect(getComparisonHref("/pokemon/pikachu", "pikachu")).toBe(
			"/compare/pikachu",
		);
	});

	test("encodes individual segments after decoding the pathname slug", () => {
		expect(getComparisonHref("/pokemon/%C3%89voli", "M. Mime")).toBe(
			"/compare/%C3%89voli/M.%20Mime",
		);
	});

	test("keeps invalid encoded pathname segments safe", () => {
		expect(() => getComparisonHref("/pokemon/pika%ZZ", "raichu")).not.toThrow();
		expect(getComparisonHref("/pokemon/pika%ZZ", "raichu")).toBe(
			"/compare/pika%25ZZ/raichu",
		);
	});
});

describe("ComparePokemonButton", () => {
	test("renders a labelled icon-only comparison link and tooltip content", () => {
		const html = renderToStaticMarkup(
			<ComparePokemonButton targetName="Raichu" targetSlug="raichu" />,
		);

		expect(html).toContain('href="/compare/pikachu/raichu"');
		expect(html).toContain('aria-label="Comparer Raichu"');

		const button = ComparePokemonButton({
			targetName: "Raichu",
			targetSlug: "raichu",
		});
		const [, tooltipContent] = Children.toArray(button.props.children);

		if (!isValidElement<{ children?: string }>(tooltipContent)) {
			throw new Error(
				"Expected the comparison button to render tooltip content.",
			);
		}

		expect(tooltipContent.props.children).toBe("Comparer Raichu");
	});

	test("calls onNavigate when its comparison link is followed", () => {
		let navigationCount = 0;
		const button = ComparePokemonButton({
			onNavigate: () => {
				navigationCount += 1;
			},
			targetName: "Raichu",
			targetSlug: "raichu",
		});
		const [comparisonLink] = Children.toArray(button.props.children);

		if (!isValidElement<{ onClick?: () => void }>(comparisonLink)) {
			throw new Error("Expected the comparison button to render a link.");
		}

		comparisonLink.props.onClick?.();
		expect(navigationCount).toBe(1);
	});
});
