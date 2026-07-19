import { describe, expect, test } from "bun:test";

import { normalizePokemonSlug } from "./slug";

describe("normalizePokemonSlug", () => {
  test("normalizes accents, spaces and case", () => {
    expect(normalizePokemonSlug("  Salamèche  ")).toBe("salameche");
  });

  test("handles special canonical names", () => {
    expect(normalizePokemonSlug("Mr. Mime")).toBe("mr-mime");
    expect(normalizePokemonSlug("Nidoran♀")).toBe("nidoran-f");
    expect(normalizePokemonSlug("Type: Null")).toBe("type-null");
  });
});
