// Starts a post, or the translation of one, with the frontmatter src/content/config.ts asks for.
//
//   pnpm new-post <slug>              src/content/post/<slug>/index.md, in Korean, dated today
//   pnpm new-post <slug> --lang en    the same, in English
//   pnpm new-post <slug> --translate  <slug>-en (or -ko): the post in its other language, named by
//                                     the original's translationSlug (README.md, "번역본")
//
// Title and description are left empty: the build stops until they are written.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const USAGE = "usage: pnpm new-post <slug> [--lang en | --translate]";
const [slug, ...flags] = process.argv.slice(2);
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
	fail(`${USAGE} (slug: lower-case words joined by -)`);

const folder = (name) => `src/content/post/${name}`;
const other = (lang) => (lang === "ko" ? "en" : "ko");

if (flags.includes("--translate")) translate();
else start();

function start() {
	const lang = flags.includes("--lang") ? flags[flags.indexOf("--lang") + 1] : "ko";
	if (lang !== "ko" && lang !== "en") fail(`${USAGE} (lang: ko or en)`);
	create(slug, [`publishDate: "${today()}"`, "tags: []", `lang: "${lang}"`]);
}

function translate() {
	const original = ["index.md", "index.mdx"]
		.map((name) => `${folder(slug)}/${name}`)
		.find((file) => existsSync(file));
	if (!original) fail(`no post ${slug}`);
	const text = readFileSync(original, "utf8");
	const head = text.match(/^---\n([^]*?)\n---/)?.[1];
	if (head === undefined) fail(`${original}: no frontmatter`);
	if (/^translationSlug:/m.test(head)) fail(`${slug} has a translation already`);
	const field = (name) => head.match(new RegExp(`^${name}:.*$`, "m"))?.[0];
	// The schema's default language is English.
	const from = head.match(/^lang:\s*["']?(ko|en)/m)?.[1] ?? "en";
	const target = `${slug}-${other(from)}`;
	create(target, [
		field("publishDate") ?? `publishDate: "${today()}"`,
		field("tags") ?? "tags: []",
		`lang: "${other(from)}"`,
		'translationQuality: "draft"',
	]);
	const linked = `${head}\ntranslationSlug: "${target}"`;
	writeFileSync(
		original,
		text.replace(head, () => linked),
	);
	console.log(`${original}: translationSlug: "${target}"`);
}

function create(name, fields) {
	if (existsSync(folder(name))) fail(`${folder(name)} exists already`);
	mkdirSync(folder(name), { recursive: true });
	const file = `${folder(name)}/index.md`;
	const head = [
		'title: "" # 60자 이하',
		'description: "" # 20~160자. 검색 결과와 글 목록에 나가는 요약',
		...fields,
	];
	writeFileSync(file, `---\n${head.join("\n")}\n---\n\n`);
	console.log(`${file}: write the title, the description and the post`);
}

/** Today where the post is written, as YYYY-MM-DD. */
function today() {
	const now = new Date();
	const pad = (n) => String(n).padStart(2, "0");
	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function fail(message) {
	console.error(message);
	process.exit(1);
}
