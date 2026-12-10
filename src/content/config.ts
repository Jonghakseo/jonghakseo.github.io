import { z, defineCollection } from "astro:content";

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
			publishDate: z
				.string()
				.or(z.date())
				.transform((val) => new Date(val)),
			updatedDate: z
				.string()
				.optional()
				.transform((str) => (str ? new Date(str) : undefined)),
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

// The theme's sample posts, kept for reference and shown nowhere. Declared so Astro 5 doesn't have
// to guess at the folder.
const postLegacy = defineCollection({ type: "content" });

export const collections = { post, "post-legacy": postLegacy };
