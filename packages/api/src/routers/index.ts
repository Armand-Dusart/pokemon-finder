import type { RouterClient } from "@orpc/server";
import { db } from "@pokemon-finder/db";
import { z } from "zod";

import { publicProcedure } from "../index";
import {
	pokemonDetailsSchema,
	pokemonLeaderboardEntrySchema,
	pokemonSearchResultSchema,
	pokemonVariantSchema,
} from "../pokemon/models";
import { pokeApiProvider } from "../pokemon/pokeapi";
import { createPokemonService } from "../pokemon/service";
import { createPokemonStore } from "../pokemon/store";

const pokemonService = createPokemonService(
	createPokemonStore(db),
	pokeApiProvider,
);

export const appRouter = {
	healthCheck: publicProcedure.handler(() => {
		return "OK";
	}),
	searchPokemon: publicProcedure
		.errors({
			UPSTREAM_ERROR: {},
		})
		.input(
			z.object({
				query: z.string().trim().min(1),
			}),
		)
		.output(z.array(pokemonSearchResultSchema))
		.handler(async ({ input }) => {
			return pokemonService.searchPokemon(input.query);
		}),
	getPokemonBySlug: publicProcedure
		.errors({
			NOT_FOUND: {},
			UPSTREAM_ERROR: {},
		})
		.input(
			z.object({
				slug: z.string().trim().min(1),
			}),
		)
		.output(pokemonDetailsSchema)
		.handler(async ({ input }) => {
			return pokemonService.getPokemonBySlug(input.slug);
		}),
	getPokemonVariants: publicProcedure
		.input(
			z.object({
				slug: z.string().trim().min(1),
			}),
		)
		.output(z.array(pokemonVariantSchema))
		.handler(({ input }) => pokemonService.getPokemonVariants(input.slug)),
	recordPokemonView: publicProcedure
		.input(z.object({ slug: z.string().trim().min(1) }))
		.output(z.object({ recorded: z.boolean() }))
		.handler(({ input }) => pokemonService.recordPokemonView(input.slug)),
	getPokemonLeaderboard: publicProcedure
		.errors({
			SERVICE_UNAVAILABLE: {},
		})
		.output(z.array(pokemonLeaderboardEntrySchema).max(5))
		.handler(() => pokemonService.getPokemonLeaderboard()),
};
export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
