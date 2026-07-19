import { describe, expect, test } from "bun:test";

import {
	getComparisonInsights,
	getPokemonInsights,
} from "./editorial-insights";

type Stats = Parameters<typeof getPokemonInsights>[0];
type Matchups = Parameters<typeof getPokemonInsights>[1];

const stats = (value: number, overrides: Partial<Stats> = {}): Stats => ({
	hp: value,
	attack: value,
	defense: value,
	specialAttack: value,
	specialDefense: value,
	speed: value,
	...overrides,
});

const emptyMatchups: Matchups = {
	weak: [],
	resist: [],
	neutral: [],
};

describe("getPokemonInsights", () => {
	test("calcule le total et choisit la statistique dominante", () => {
		const result = getPokemonInsights(
			stats(10, { attack: 80, specialAttack: 95 }),
			emptyMatchups,
		);

		expect(result.total).toBe(215);
		expect(result.dominantStat).toEqual({
			key: "specialAttack",
			label: "Attaque spéciale",
			value: 95,
			level: "solide",
		});
	});

	test("classe chacune des six statistiques", () => {
		const result = getPokemonInsights(
			{
				hp: 59,
				attack: 60,
				defense: 89,
				specialAttack: 90,
				specialDefense: 119,
				speed: 120,
			},
			emptyMatchups,
		);

		expect(result.stats.map(({ key, level }) => [key, level])).toEqual([
			["hp", "limité"],
			["attack", "correct"],
			["defense", "correct"],
			["specialAttack", "solide"],
			["specialDefense", "solide"],
			["speed", "excellent"],
		]);
	});

	test("départage une statistique dominante selon l'ordre éditorial", () => {
		const result = getPokemonInsights(
			stats(10, { hp: 120, attack: 120 }),
			emptyMatchups,
		);

		expect(result.dominantStat.key).toBe("hp");
	});

	test.each([
		[0, "limité"],
		[59, "limité"],
		[60, "correct"],
		[89, "correct"],
		[90, "solide"],
		[119, "solide"],
		[120, "excellent"],
	] as const)("classe la borne %i comme %s", (value, level) => {
		const result = getPokemonInsights(stats(value), emptyMatchups);

		expect(result.dominantStat.level).toBe(level);
	});

	test("résume des matchups vides", () => {
		const result = getPokemonInsights(stats(50), emptyMatchups);

		expect(result.matchups).toEqual({
			weak: { types: [], remainingCount: 0 },
			resist: { types: [], remainingCount: 0 },
			neutral: { types: [], remainingCount: 0 },
		});
	});

	test("limite chaque résumé de types à trois entrées", () => {
		const result = getPokemonInsights(stats(50), {
			weak: ["Eau", "Sol", "Roche", "Feu", "Glace"],
			resist: ["Plante", "Acier", "Fée", "Insecte"],
			neutral: ["Normal", "Combat", "Vol"],
		});

		expect(result.matchups).toEqual({
			weak: {
				types: ["Eau", "Sol", "Roche"],
				remainingCount: 2,
			},
			resist: {
				types: ["Plante", "Acier", "Fée"],
				remainingCount: 1,
			},
			neutral: {
				types: ["Normal", "Combat", "Vol"],
				remainingCount: 0,
			},
		});
	});
});

describe("getComparisonInsights", () => {
	test("calcule les totaux et les écarts signés et absolus par statistique", () => {
		const result = getComparisonInsights(
			stats(50, { hp: 80, defense: 30 }),
			stats(40, { hp: 60, attack: 70 }),
		);

		expect(result.leftTotal).toBe(310);
		expect(result.rightTotal).toBe(290);
		expect(result.stats).toEqual([
			{
				key: "hp",
				label: "HP",
				leftValue: 80,
				rightValue: 60,
				signedDifference: 20,
				absoluteDifference: 20,
				winner: "left",
			},
			{
				key: "attack",
				label: "Attaque",
				leftValue: 50,
				rightValue: 70,
				signedDifference: -20,
				absoluteDifference: 20,
				winner: "right",
			},
			{
				key: "defense",
				label: "Défense",
				leftValue: 30,
				rightValue: 40,
				signedDifference: -10,
				absoluteDifference: 10,
				winner: "right",
			},
			{
				key: "specialAttack",
				label: "Attaque spéciale",
				leftValue: 50,
				rightValue: 40,
				signedDifference: 10,
				absoluteDifference: 10,
				winner: "left",
			},
			{
				key: "specialDefense",
				label: "Défense spéciale",
				leftValue: 50,
				rightValue: 40,
				signedDifference: 10,
				absoluteDifference: 10,
				winner: "left",
			},
			{
				key: "speed",
				label: "Vitesse",
				leftValue: 50,
				rightValue: 40,
				signedDifference: 10,
				absoluteDifference: 10,
				winner: "left",
			},
		]);
		expect("winner" in result).toBe(false);
	});

	test("indique une égalité par statistique", () => {
		const result = getComparisonInsights(stats(75), stats(75));

		expect(result.stats.every((stat) => stat.winner === "tie")).toBe(true);
		expect(result.largestGap).toEqual(result.stats[0]);
	});

	test("départage les plus grands écarts identiques selon l'ordre éditorial", () => {
		const result = getComparisonInsights(
			stats(50, { attack: 80, defense: 20 }),
			stats(50, { attack: 50, defense: 50 }),
		);

		expect(result.largestGap.key).toBe("attack");
		expect(result.largestGap.absoluteDifference).toBe(30);
	});
});
