import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { setMockPathname } from "@/test-helpers/mock-pathname.test";

const { default: PokemonVariants } = await import("./pokemon-variants");

const electricType = { key: "electric" as const, label: "Électrik" };

describe("PokemonVariants", () => {
	test("exposes comparison links for non-current variants but not the current variant", () => {
		setMockPathname("/pokemon/pikachu");

		const html = renderToStaticMarkup(
			<PokemonVariants
				currentSlug="pikachu"
				variants={[
					{
						slug: "pikachu",
						name: "Pikachu",
						formLabel: "Forme standard",
						formKind: "standard",
						imageUrl: "https://example.com/pikachu.png",
						types: [electricType],
						isDefault: true,
					},
					{
						slug: "pikachu-rock-star",
						name: "Pikachu Rock Star",
						formLabel: "Rock Star",
						formKind: "alternate",
						imageUrl: "https://example.com/pikachu-rock-star.png",
						types: [electricType],
						isDefault: false,
					},
				]}
			/>,
		);

		expect(html).not.toContain('aria-label="Comparer Pikachu"');
		expect(html).toContain('href="/pokemon/pikachu-rock-star"');
		expect(html).toContain('href="/compare/pikachu/pikachu-rock-star"');
		expect(html).toContain('aria-label="Comparer Pikachu Rock Star"');
		expect(html).not.toMatch(/<a\b(?:(?!<\/a>)[\s\S])*<a\b/);
	});
});
