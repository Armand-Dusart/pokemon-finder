import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { setMockPathname } from "@/test-helpers/mock-pathname.test";

const { default: PokemonEvolutions } = await import("./pokemon-evolutions");

const psychicType = { key: "psychic" as const, label: "Psy" };

describe("PokemonEvolutions", () => {
	test("groups alternative evolutions in the same vertical stage", () => {
		setMockPathname("/pokemon/gardevoir");

		const html = renderToStaticMarkup(
			<PokemonEvolutions
				currentSlug="gardevoir"
				evolutions={[
					{
						slug: "ralts",
						name: "Tarsal",
						imageUrl: "https://example.com/ralts.png",
						types: [psychicType],
						stage: 1,
						parentSlug: null,
					},
					{
						slug: "kirlia",
						name: "Kirlia",
						imageUrl: "https://example.com/kirlia.png",
						types: [psychicType],
						stage: 2,
						parentSlug: "ralts",
					},
					{
						slug: "gardevoir",
						name: "Gardevoir",
						imageUrl: "https://example.com/gardevoir.png",
						types: [psychicType],
						stage: 3,
						parentSlug: "kirlia",
					},
					{
						slug: "gallade",
						name: "Gallame",
						imageUrl: "https://example.com/gallade.png",
						types: [psychicType],
						stage: 3,
						parentSlug: "kirlia",
					},
				]}
			/>,
		);

		expect(html.match(/data-evolution-stage="3"/g)).toHaveLength(1);
		expect(html).toContain('data-evolution-branch="gardevoir"');
		expect(html).toContain('data-evolution-branch="gallade"');
		expect(html).toContain('aria-current="page"');
		expect(html).toContain('data-slot="evolution-rail"');
	});

	test("exposes comparison links for alternatives but not the current evolution", () => {
		setMockPathname("/pokemon/gardevoir");

		const html = renderToStaticMarkup(
			<PokemonEvolutions
				currentSlug="gardevoir"
				evolutions={[
					{
						slug: "ralts",
						name: "Tarsal",
						imageUrl: "https://example.com/ralts.png",
						types: [psychicType],
						stage: 1,
						parentSlug: null,
					},
					{
						slug: "gardevoir",
						name: "Gardevoir",
						imageUrl: "https://example.com/gardevoir.png",
						types: [psychicType],
						stage: 3,
						parentSlug: "ralts",
					},
				]}
			/>,
		);

		expect(html).toContain('href="/pokemon/ralts"');
		expect(html).toContain('href="/compare/gardevoir/ralts"');
		expect(html).toContain('aria-label="Comparer Tarsal"');
		const raltsBranch = html.match(
			/data-evolution-branch="ralts">([\s\S]*?)<\/li>/,
		)?.[1];
		expect(raltsBranch).toContain("motion-reduce:transition-none");
		expect(html).toContain('href="/pokemon/gardevoir"');
		expect(html).not.toContain('aria-label="Comparer Gardevoir"');
		expect(html).not.toMatch(/<a\b(?:(?!<\/a>)[\s\S])*<a\b/);
	});
});
