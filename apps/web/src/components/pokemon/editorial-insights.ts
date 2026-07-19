export type PokemonStatKey =
	| "hp"
	| "attack"
	| "defense"
	| "specialAttack"
	| "specialDefense"
	| "speed";

export type PokemonStatsInput = Record<PokemonStatKey, number>;

export type PokemonMatchupsInput = {
	weak: string[];
	resist: string[];
	neutral: string[];
};

export type StatLevel = "limité" | "correct" | "solide" | "excellent";

export type TypeSummary = {
	types: string[];
	remainingCount: number;
};

export type PokemonInsights = {
	total: number;
	stats: Array<{
		key: PokemonStatKey;
		label: string;
		value: number;
		level: StatLevel;
	}>;
	dominantStat: {
		key: PokemonStatKey;
		label: string;
		value: number;
		level: StatLevel;
	};
	matchups: Record<keyof PokemonMatchupsInput, TypeSummary>;
};

export type ComparisonStatInsight = {
	key: PokemonStatKey;
	label: string;
	leftValue: number;
	rightValue: number;
	signedDifference: number;
	absoluteDifference: number;
	winner: "left" | "right" | "tie";
};

export type ComparisonInsights = {
	leftTotal: number;
	rightTotal: number;
	stats: ComparisonStatInsight[];
	largestGap: ComparisonStatInsight;
};

const STAT_DEFINITIONS: ReadonlyArray<readonly [PokemonStatKey, string]> = [
	["hp", "HP"],
	["attack", "Attaque"],
	["defense", "Défense"],
	["specialAttack", "Attaque spéciale"],
	["specialDefense", "Défense spéciale"],
	["speed", "Vitesse"],
];

function getTotal(stats: PokemonStatsInput): number {
	return STAT_DEFINITIONS.reduce((total, [key]) => total + stats[key], 0);
}

function getStatLevel(value: number): StatLevel {
	if (value < 60) {
		return "limité";
	}

	if (value < 90) {
		return "correct";
	}

	if (value < 120) {
		return "solide";
	}

	return "excellent";
}

function summarizeTypes(types: string[]): TypeSummary {
	return {
		types: types.slice(0, 3),
		remainingCount: Math.max(types.length - 3, 0),
	};
}

export function getPokemonInsights(
	stats: PokemonStatsInput,
	matchups: PokemonMatchupsInput,
): PokemonInsights {
	const dominantStat = STAT_DEFINITIONS.reduce((dominant, current) =>
		stats[current[0]] > stats[dominant[0]] ? current : dominant,
	);
	const [key, label] = dominantStat;
	const value = stats[key];
	const statInsights = STAT_DEFINITIONS.map(([statKey, statLabel]) => ({
		key: statKey,
		label: statLabel,
		value: stats[statKey],
		level: getStatLevel(stats[statKey]),
	}));

	return {
		total: getTotal(stats),
		stats: statInsights,
		dominantStat: {
			key,
			label,
			value,
			level: getStatLevel(value),
		},
		matchups: {
			weak: summarizeTypes(matchups.weak),
			resist: summarizeTypes(matchups.resist),
			neutral: summarizeTypes(matchups.neutral),
		},
	};
}

export function getComparisonInsights(
	left: PokemonStatsInput,
	right: PokemonStatsInput,
): ComparisonInsights {
	const stats = STAT_DEFINITIONS.map<ComparisonStatInsight>(([key, label]) => {
		const leftValue = left[key];
		const rightValue = right[key];
		const signedDifference = leftValue - rightValue;
		const winner: ComparisonStatInsight["winner"] =
			signedDifference > 0 ? "left" : signedDifference < 0 ? "right" : "tie";

		return {
			key,
			label,
			leftValue,
			rightValue,
			signedDifference,
			absoluteDifference: Math.abs(signedDifference),
			winner,
		};
	});
	const largestGap = stats.reduce((largest, current) =>
		current.absoluteDifference > largest.absoluteDifference ? current : largest,
	);

	return {
		leftTotal: getTotal(left),
		rightTotal: getTotal(right),
		stats,
		largestGap,
	};
}
