import type { MetadataRoute } from "next";

import { FEATURED_POKEMON_SLUGS, SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{
			url: SITE_URL,
			changeFrequency: "daily",
			priority: 1,
		},
		...FEATURED_POKEMON_SLUGS.map((slug) => ({
			url: `${SITE_URL}/pokemon/${slug}`,
			changeFrequency: "weekly" as const,
			priority: 0.8,
		})),
	];
}
