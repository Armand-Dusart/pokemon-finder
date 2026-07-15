import { describe, expect, test } from "bun:test";

import { pokemonLeaderboardEntrySchema } from "./models";

describe("pokemonLeaderboardEntrySchema", () => {
  test("accepts a ranked Pokemon with a non-negative view count", () => {
    expect(
      pokemonLeaderboardEntrySchema.parse({
        slug: "pikachu",
        name: "Pikachu",
        imageUrl: "https://example.com/pikachu.png",
        types: [{ key: "electric", label: "Électrik" }],
        viewCount: 12,
      }),
    ).toMatchObject({ slug: "pikachu", viewCount: 12 });
  });

  test("rejects a negative view count", () => {
    expect(() =>
      pokemonLeaderboardEntrySchema.parse({
        slug: "pikachu",
        name: "Pikachu",
        imageUrl: "https://example.com/pikachu.png",
        types: [{ key: "electric", label: "Électrik" }],
        viewCount: -1,
      }),
    ).toThrow();
  });
});
