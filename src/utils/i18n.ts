export const languages = ["en", "ko"] as const;
export type Lang = (typeof languages)[number];

export function getLang(url: URL): Lang {
	return url.pathname.split("/")[1] === "ko" ? "ko" : "en";
}

/** Keep English at the existing URLs, including when switching back from Korean. */
export function localize(path: string, lang: Lang) {
	const base = path.replace(/^\/ko(?=\/|$)/, "") || "/";
	return lang === "ko" ? `/ko${base}` : base;
}

// Tag URLs stay stable across languages, just like article slugs.
export function tagLabel(tag: string, lang: Lang) {
	return lang === "en" && tag === "회고" ? "retrospective" : tag;
}

export function localeParams(lang: Lang) {
	return { lang: lang === "ko" ? lang : undefined };
}
