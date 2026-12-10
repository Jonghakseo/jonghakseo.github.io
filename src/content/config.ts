import { z, defineCollection } from "astro:content";

/**
 * A calendar day, written YYYY-MM-DD (or unquoted, which YAML reads as a date): either is midnight UTC
 * wherever the site is built. Other forms such as "2023/12/23" are read in the build machine's time
 * zone, and a build in Seoul and one in CI gave a post different dates.
 */
const day = z
	.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "write the date as YYYY-MM-DD"), z.date()])
	.transform((value) => new Date(value))
	.refine((date) => !Number.isNaN(date.valueOf()), "not a date");

function removeDupsAndLowerCase(array: string[]) {
	if (!array.length) return array;
	const lowercaseItems = array.map((str) => str.toLowerCase());
	const distinctItems = new Set(lowercaseItems);
	return Array.from(distinctItems);
}

const post = defineCollection({
	type: "content",
	schema: ({ image }) =>
		z.object({
			title: z.string().max(60),
			description: z.string().min(20).max(160),
			publishDate: day,
			updatedDate: day.optional(),
			coverImage: z
				.object({
					src: image(),
					alt: z.string(),
				})
				.optional(),
			tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
			ogImage: z.string().optional(),
			lang: z.enum(["ko", "en"]).default("en"),
			translationSlug: z.string().optional(),
			translationQuality: z.enum(["draft", "reviewed", "final"]).optional(),
		}),
});

export const collections = { post };
