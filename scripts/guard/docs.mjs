// The docs an agent reads before a change point at code that is there: every path they name exists,
// and AGENTS.md maps every folder directly under src/, every route and every doc in docs/agents/.
//
// docs/paths, exactly:
// - A link target `](…)` that is not a URL is a file or folder beside the doc (from the root when it
//   starts with /), and its `#anchor` (or a bare `#anchor`: the doc itself) names one of the markdown
//   file's headings.
// - A `code` span is a path when it holds no whitespace, <, >, … or *, doesn't start with @, -, ./, ../,
//   ~, # or a URL scheme, isn't a dot and one word (`.md`, `.nvmrc`, `.wallpaper`), and, with a `#…`
//   suffix dropped, ends in / or a known extension (so a rule id such as `docs/map` is not one). With
//   a / and a top folder of the repository as its first segment, it is a file or folder from the root
//   or beside the doc; without a /, it is the name of some file. Anything else is not a path.
import { posix } from "node:path";
import { anchors, prose } from "./headings.mjs";

const DOCS =
	/^(AGENTS\.md|README\.md|docs\/agents\/.+\.md|src\/components\/liquid-glass\/README\.md)$/;
const EXTENSIONS =
	/\.(astro|cjs|css|html|ico|jpe?g|js|json|jsonc|jsx|md|mdx|mjs|mts|pdf|png|svg|ts|tsx|ttf|webmanifest|webp|woff2?|ya?ml)$/;
const URL_SCHEME = /^[a-z][\w+.-]*:/i;

export const docs = [
	{
		id: "docs/paths",
		doc: "docs/agents/guards.md",
		check(repo) {
			const problems = [];
			for (const file of repo.files.filter((f) => DOCS.test(f))) {
				for (const { content, line } of prose(repo.read(file))) {
					const spans = [...content.matchAll(/`([^`]+)`/g)].map(([, span]) => span);
					const links = content
						.replace(/`[^`]*`/g, "")
						.matchAll(/\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/g);
					const messages = [
						...spans.map((span) => checkSpan(repo, file, span)),
						...[...links].map(([, target]) => checkLink(repo, file, target)),
					];
					for (const message of messages.filter(Boolean)) problems.push({ file, line, message });
				}
			}
			return problems;
		},
	},
	{
		id: "docs/map",
		doc: "AGENTS.md",
		check(repo) {
			const agents = repo.read("AGENTS.md");
			const spans = [...agents.matchAll(/`([^`]+)`/g)].map(([, span]) => span);
			const folders = new Set(
				repo.files.filter((f) => /^src\/[^/]+\//.test(f)).map((f) => f.split("/", 2).join("/")),
			);
			// A route is named by its top segment: `posts/[slug]` covers src/pages/posts/, `about` about.astro.
			const routes = new Set(
				repo.files
					.filter((f) => f.startsWith("src/pages/"))
					.map((f) => f.slice("src/pages/".length))
					.filter((f) => !f.startsWith("_"))
					.map((f) => (f.includes("/") ? `${f.split("/")[0]}/` : f.replace(/\.[^.]+$/, ""))),
			);
			const routeNamed = (route) =>
				route.endsWith("/") ? spans.some((span) => span.startsWith(route)) : spans.includes(route);
			const guides = repo.files.filter((f) => /^docs\/agents\/.+\.md$/.test(f));
			return [
				...[...folders]
					.filter((folder) => !spans.includes(`${folder}/`))
					.map((f) => `the folder \`${f}/\``),
				...[...routes]
					.filter((route) => !routeNamed(route))
					.map((route) => `the route \`${route}${route.endsWith("/") ? "…" : ""}\``),
				...guides.filter((guide) => !spans.includes(guide)).map((guide) => `the doc \`${guide}\``),
			].map((what) => ({ file: "AGENTS.md", message: `name ${what}` }));
		},
	},
];

function checkLink(repo, doc, target) {
	if (URL_SCHEME.test(target)) return "";
	const at = target.indexOf("#");
	const path = at < 0 ? target : target.slice(0, at);
	const file = path
		? posix.normalize(path.startsWith("/") ? path.slice(1) : posix.join(posix.dirname(doc), path))
		: doc;
	if (file.startsWith("../") || !repo.exists(file)) return `${target} is not there`;
	const anchor = at < 0 ? "" : target.slice(at + 1);
	if (!anchor || !/\.mdx?$/.test(file) || anchors(repo.read(file)).has(anchor)) return "";
	return `${target}: ${file} has no heading #${anchor}`;
}

function checkSpan(repo, doc, span) {
	if (/[\s<>…*]|^(@|-|\.\.?\/|~|#)/.test(span) || URL_SCHEME.test(span)) return "";
	if (/^\.\w+$/.test(span)) return "";
	const path = span.replace(/#.*/, "");
	if (!EXTENSIONS.test(path) && !path.endsWith("/")) return "";
	if (path.includes("/")) {
		if (!repo.exists(`${path.split("/")[0]}/`)) return "";
		const here = posix.dirname(doc) === "." ? "" : `${posix.dirname(doc)}/`;
		return repo.exists(path) || repo.exists(here + path) ? "" : `${span} is not there`;
	}
	return repo.files.some((f) => f === path || f.endsWith(`/${path}`)) ? "" : `${span} is not there`;
}
