import { getCollection, type CollectionEntry } from "astro:content";
import type { Lang } from "./i18n";

/**
 * Every post, in the order of their folders. Astro 5 hands a collection back in no promised order,
 * and what is told apart by that order alone (posts of one day, tags with one count) would change
 * from build to build.
 */
export async function getPosts() {
	// "name/" sorts as the folders do on disk: "metaprogramming-ko" before "metaprogramming".
	const key = (post: CollectionEntry<"post">) => `${post.slug}/`;
	return (await getCollection("post")).sort((a, b) =>
		key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0,
	);
}

export function sortMDByDate(posts: Array<CollectionEntry<"post">>) {
	return posts.sort((a, b) => {
		const aDate = new Date(a.data.updatedDate ?? a.data.publishDate).valueOf();
		const bDate = new Date(b.data.updatedDate ?? b.data.publishDate).valueOf();
		return bDate - aDate;
	});
}

function getAllTags(posts: Array<CollectionEntry<"post">>) {
	return posts.flatMap((post) => [...post.data.tags]);
}

export function getUniqueTags(posts: Array<CollectionEntry<"post">>) {
	return [...new Set(getAllTags(posts))];
}

export function getUniqueTagsWithCount(
	posts: Array<CollectionEntry<"post">>,
): Array<[string, number]> {
	return [
		...getAllTags(posts).reduce(
			(acc, t) => acc.set(t, (acc.get(t) || 0) + 1),
			new Map<string, number>(),
		),
	].sort((a, b) => b[1] - a[1]);
}

/** A pair shares its URL, dates and tags, but renders the selected file and its social card. */
export function getLocalizedPosts(posts: CollectionEntry<"post">[], lang: Lang) {
	const bySlug = new Map(posts.map((post) => [post.slug, post]));
	const translations = new Set(posts.map((post) => post.data.translationSlug));
	return posts
		.filter((post) => !translations.has(post.slug))
		.map((original) => {
			const { translationSlug, tags, publishDate, updatedDate } = original.data;
			if (original.data.lang === lang || !translationSlug) return original;
			const translation = bySlug.get(translationSlug);
			if (!translation) throw new Error(`Missing translation: ${translationSlug}`);
			return {
				...translation,
				slug: original.slug,
				data: {
					...translation.data,
					tags,
					publishDate,
					updatedDate,
					ogImage: translation.data.ogImage ?? `/og-image/${translation.slug}.png`,
				},
			};
		});
}
