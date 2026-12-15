import { menuLinks } from "@/site-config";
import { localize, type Lang } from "@/utils/i18n";

const koreanTitles: Record<string, string> = {
	"/": "홈",
	"/about/": "소개",
	"/posts/": "블로그",
};

export function getMenu(lang: Lang) {
	return menuLinks.map(({ title, path }) => ({
		title: lang === "ko" ? (koreanTitles[path] ?? title) : title,
		path: localize(path, lang),
	}));
}
