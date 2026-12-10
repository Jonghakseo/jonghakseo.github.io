import rss from "@astrojs/rss";
import { siteConfig } from "@/site-config";
import { getPosts, sortMDByDate, getMainPosts } from "@/utils";

export const GET = async () => {
	const allPosts = await getPosts();
	const posts = sortMDByDate(getMainPosts(allPosts));

	return rss({
		title: siteConfig.title,
		description: siteConfig.description,
		site: import.meta.env.SITE,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.publishDate,
			link: `posts/${post.slug}`,
		})),
	});
};
