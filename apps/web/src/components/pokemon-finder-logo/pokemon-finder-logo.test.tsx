import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import PokemonFinderLogo from ".";

describe("PokemonFinderLogo", () => {
	test("renders the decorative Poké Ball magnifier mark", () => {
		const html = renderToStaticMarkup(<PokemonFinderLogo />);

		expect(html).toContain('data-logo="pokemon-finder"');
		expect(html).toContain('aria-hidden="true"');
		expect(html).toContain("<circle");
		expect(html).toContain("<path");
		expect(html).not.toContain(">PF<");
	});
});
