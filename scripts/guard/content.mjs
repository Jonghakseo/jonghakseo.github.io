// A post and its translation are linked one way: the original names the translation
// (translationSlug); the translation names nothing, is in the other language, and says how far it
// was checked (translationQuality). The language toggle and the post lists rely on it.

const POST = /^src\/content\/post\/([^/]+)\/index\.mdx?$/;

export const content = [
	{
		id: "content/translations",
		doc: "README.md#번역본",
		check(repo) {
			const posts = new Map();
			for (const file of repo.files) {
				const slug = file.match(POST)?.[1];
				if (slug) posts.set(slug, { file, data: frontmatter(repo.read(file)) });
			}
			const problems = [];
			const translated = new Map();
			for (const [slug, { file, data }] of posts) {
				const target = data.translationSlug;
				if (!target) continue;
				const translation = posts.get(target);
				if (!translation) {
					problems.push({ file, message: `translationSlug "${target}": there is no such post` });
					continue;
				}
				const say = (message) => problems.push({ file: translation.file, message });
				const want = other(data.lang);
				if (translation.data.translationSlug)
					say(`the translation of ${slug} names no translation`);
				if (lang(translation.data) !== want) say(`the translation of ${slug} is in ${want}`);
				if (!translation.data.translationQuality) {
					say("a translation says how far it was checked: translationQuality");
				}
				if (translated.has(target)) {
					problems.push({
						file,
						message: `${target} translates ${translated.get(target)} already`,
					});
				}
				translated.set(target, slug);
			}
			return problems;
		},
	},
];

/** The frontmatter's one-line fields (`key: "value"`), which is all this rule reads. */
function frontmatter(text) {
	const head = text.match(/^---\r?\n([^]*?)\r?\n---/)?.[1] ?? "";
	const fields = head.matchAll(/^(\w+):\s*["']?([^"'\n#]*?)["']?\s*(?:#.*)?$/gm);
	return Object.fromEntries([...fields].map(([, key, value]) => [key, value]));
}

// The schema's default language is English.
const lang = (data) => data.lang || "en";
const other = (value) => (lang({ lang: value }) === "ko" ? "en" : "ko");
