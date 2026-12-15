import type { APIContext } from "astro";
import rss from "@astrojs/rss";
import { siteConfig } from "@/site-config";
import { getPosts, sortMDByDate, getLocalizedPosts } from "@/utils";
import { getLang, languages, localeParams, localize } from "@/utils/i18n";

export const getStaticPaths = () => languages.map((lang) => ({ params: localeParams(lang) }));

export const GET = async ({ url, site }: APIContext) => {
	const lang = getLang(url);
	const posts = sortMDByDate(getLocalizedPosts(await getPosts(), lang));
	return rss({
		title: lang === "ko" ? "서종학의 블로그" : siteConfig.title,
		description: lang === "ko" ? "서종학의 블로그" : siteConfig.description,
		site: new URL(localize("/", lang), site),
		customData: `<language>${lang}</language>`,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.publishDate,
			link: new URL(localize(`/posts/${post.slug}/`, lang), site).href,
		})),
	});
};
