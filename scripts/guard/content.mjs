// A post and its translation are linked one way: the original names the translation
// (translationSlug); the translation names nothing, is in the other language, and says how far it
// was checked (translationQuality). The language toggle and the post lists rely on it.
import { slug } from "./headings.mjs";

const POST = /^src\/content\/post\/([^/]+)\/index\.mdx?$/;

export const content = [
	{
		id: "content/translations",
		doc: "README.md#번역본",
		check(repo) {
			const posts = new Map();
			for (const file of repo.files) {
				const folder = file.match(POST)?.[1];
				if (!folder) continue;
				const data = frontmatter(repo.read(file));
				// The slug Astro gives the post: its own, or its folder's name as github-slugger makes it.
				posts.set(data.slug || slug(folder), { file, data });
			}
			const problems = [];
			const translated = new Map();
			for (const [name, { file, data }] of posts) {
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
					say(`the translation of ${name} names no translation`);
				if (lang(translation.data) !== want) {
					say(`the translation of ${name} should be in ${want}, not ${lang(translation.data)}`);
				}
				if (!translation.data.translationQuality) {
					say("a translation says how far it was checked: translationQuality");
				}
				if (translated.has(target)) {
					problems.push({
						file,
						message: `${target} translates ${translated.get(target)} already`,
					});
				}
				translated.set(target, name);
			}
			for (const [name, { file, data }] of posts) {
				if (data.translationQuality && !translated.has(name)) {
					problems.push({
						file,
						message:
							"a translation no post names: name it in its original's translationSlug, or it is listed as a post of its own",
					});
				}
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
