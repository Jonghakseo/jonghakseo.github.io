// Starts a post, or the translation of one, with the frontmatter src/content/config.ts asks for.
//
//   pnpm new-post <slug>              src/content/post/<slug>/index.md, in Korean, dated today
//   pnpm new-post <slug> --lang en    the same, in English
//   pnpm new-post <slug> --translate  <slug>-en (or -ko): the post in its other language, named by
//                                     the original's translationSlug (README.md, "번역본")
//
// Title and description are left empty: the build stops until they are written.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const USAGE = "usage: pnpm new-post <slug> [--lang en | --translate]";
const [slug, ...flags] = process.argv.slice(2);
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
	fail(`${USAGE} (slug: lower-case words joined by -)`);

const POSTS = "src/content/post";
const folder = (name) => `${POSTS}/${name}`;
const other = (lang) => (lang === "ko" ? "en" : "ko");
const FRONTMATTER = /^---\r?\n([^]*?)\r?\n---/;

const options = parse(flags);
if (options.translate) translate();
else start(options.lang ?? "ko");

/** `--translate`, or `--lang ko|en`; anything else is a mistake worth stopping for. */
function parse(args) {
	const options = {};
	for (let i = 0; i < args.length; i++) {
		if (args[i] === "--translate") options.translate = true;
		else if (args[i] === "--lang") {
			options.lang = args[++i];
			if (options.lang !== "ko" && options.lang !== "en") fail(`${USAGE} (lang: ko or en)`);
		} else fail(`${USAGE} (unknown: ${args[i]})`);
	}
	if (options.translate && options.lang)
		fail(`${USAGE} (a translation's language is the other one)`);
	return options;
}

function start(lang) {
	create(slug, "index.md", [`publishDate: "${today()}"`, "tags: []", `lang: "${lang}"`]);
}

/** The post's file in a folder (index.md or index.mdx), if there is one. */
function postFile(name) {
	return ["index.md", "index.mdx"]
		.map((file) => `${folder(name)}/${file}`)
		.find((file) => existsSync(file));
}

function frontmatter(file) {
	return readFileSync(file, "utf8").match(FRONTMATTER)?.[1];
}

function translate() {
	const original = postFile(slug);
	if (!original) fail(`no post ${slug}`);
	const text = readFileSync(original, "utf8");
	const head = text.match(FRONTMATTER)?.[1];
	if (head === undefined) fail(`${original}: no frontmatter`);
	if (/^translationSlug:/m.test(head)) fail(`${slug} has a translation already`);
	if (/^translationQuality:/m.test(head) || namedAsTranslation(slug))
		fail(`${slug} is a translation: translate its original instead`);
	const field = (name) => head.match(new RegExp(`^${name}:.*$`, "m"))?.[0];
	// `tags:` and the lines that continue it: `- a` items, or a `[` list over several lines up to `]`.
	const tags = head.match(/^tags:.*(?:\r?\n[-\] \t].*)*/m)?.[0].replaceAll("\r", "");
	// The schema's default language is English.
	const from = head.match(/^lang:\s*["']?(ko|en)/m)?.[1] ?? "en";
	const target = `${slug}-${other(from)}`;
	create(target, original.slice(original.lastIndexOf("/") + 1), [
		field("publishDate") ?? `publishDate: "${today()}"`,
		tags ?? "tags: []",
		`lang: "${other(from)}"`,
		'translationQuality: "draft"',
	]);
	const newline = text.includes("\r\n") ? "\r\n" : "\n";
	const linked = `${head}${newline}translationSlug: "${target}"`;
	writeFileSync(
		original,
		text.replace(head, () => linked),
	);
	console.log(`${original}: translationSlug: "${target}"`);
}

/** Whether some post names this one as its translation. */
function namedAsTranslation(name) {
	return readdirSync(POSTS).some((entry) => {
		const file = postFile(entry);
		const head = file && frontmatter(file);
		const named = head?.match(/^translationSlug:\s*["']?([^"'\s#]+)/m)?.[1];
		return named?.toLowerCase() === name;
	});
}

function create(name, index, fields) {
	if (existsSync(folder(name))) fail(`${folder(name)} exists already`);
	mkdirSync(folder(name), { recursive: true });
	const file = `${folder(name)}/${index}`;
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
