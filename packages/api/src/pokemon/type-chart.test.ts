import { describe, expect, test } from "bun:test";

import { computeTypeMatchups, getFrenchTypeLabel, getTypeKeyFromFrenchLabel } from "./type-chart";

describe("computeTypeMatchups", () => {
  test("computes weaknesses for a single type", () => {
    const matchups = computeTypeMatchups(["electric"]);

    expect(matchups.weak).toEqual(["ground"]);
    expect(matchups.resist).toEqual(["electric", "flying", "steel"]);
  });

  test("computes weaknesses for dual types", () => {
    const matchups = computeTypeMatchups(["grass", "poison"]);

    expect(matchups.weak).toEqual(["fire", "ice", "flying", "psychic"]);
    expect(matchups.resist).toEqual([
      "water",
      "electric",
      "grass",
      "fighting",
      "fairy",
    ]);
  });

  test("returns localized type labels", () => {
    expect(getFrenchTypeLabel("dark")).toBe("Ténèbres");
  });
});

describe("getTypeKeyFromFrenchLabel", () => {
  test("resolves accented french labels", () => {
    expect(getTypeKeyFromFrenchLabel("Fée")).toBe("fairy");
    expect(getTypeKeyFromFrenchLabel("Ténèbres")).toBe("dark");
    expect(getTypeKeyFromFrenchLabel("Électrik")).toBe("electric");
  });

  test("resolves the same labels without accents", () => {
    expect(getTypeKeyFromFrenchLabel("Fee")).toBe("fairy");
    expect(getTypeKeyFromFrenchLabel("Tenebres")).toBe("dark");
    expect(getTypeKeyFromFrenchLabel("Elektrik")).toBeUndefined();
  });
});
