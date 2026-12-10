// The docs an agent reads before a change point at code that is there: every path they name exists,
// and AGENTS.md maps every folder directly under src/, every route and every doc in docs/agents/.
import { posix } from "node:path";
import { anchors, prose } from "./headings.mjs";

const DOCS =
	/^(AGENTS\.md|README\.md|docs\/agents\/.+\.md|src\/components\/liquid-glass\/README\.md)$/;
const EXTENSIONS =
	/\.(astro|cjs|css|html|ico|jpe?g|js|json|jsonc|jsx|md|mdx|mjs|mts|pdf|png|svg|ts|tsx|ttf|webmanifest|webp|woff2?|ya?ml)$/;

export const docs = [
	{
		id: "docs/paths",
		doc: "docs/agents/guards.md",
		check(repo) {
			const problems = [];
			for (const file of repo.files.filter((f) => DOCS.test(f))) {
				for (const { path, line, link, folders } of mentions(repo.read(file))) {
					const message = link ? checkLink(repo, file, path) : checkSpan(repo, file, path, folders);
					if (message) problems.push({ file, line, message });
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

/**
 * The `code` spans and link targets of a markdown text, outside fenced blocks, with their lines and
 * the folders the same line names (`src/scripts/`), for a file name given alone in a list.
 */
function mentions(text) {
	const found = [];
	for (const { content, line } of prose(text)) {
		const spans = [...content.matchAll(/`([^`]+)`/g)].map(([, span]) => span);
		const folders = spans.filter((span) => /^[\w.-][^\s<>…*]*\/$/.test(span));
		for (const path of spans) found.push({ path, line, folders });
		const outside = content.replace(/`[^`]*`/g, "");
		for (const [, path] of outside.matchAll(/\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/g)) {
			found.push({ path, line, link: true });
		}
	}
	return found;
}

/** A link's target: a file or folder beside the doc (or from the root with /), and its anchor. */
function checkLink(repo, doc, target) {
	if (/^[a-z][\w+.-]*:/i.test(target)) return ""; // https:, mailto:
	const [path, anchor] = splitAnchor(decode(target));
	const file = path
		? posix.normalize(path.startsWith("/") ? path.slice(1) : posix.join(posix.dirname(doc), path))
		: doc;
	if (file.startsWith("../") || !repo.exists(file)) return `${target} is not there`;
	return checkAnchor(repo, file, anchor, target);
}

/**
 * A `code` span that is a path in this repository, checked; anything else (a URL, a package
 * `@ui-sdk/core`, an alias `@/utils`, a placeholder `post/<slug>/index.md`, an extension `.md`, a
 * rule `docs/map`, a route `posts/[slug]`, a command's `./dist`) is left alone. A path is looked
 * for from the root, then beside the doc; a partial path (`motion/springs.ts`) is the end of some
 * file's path; a folder or glob is checked when its top folder is there. A file name alone is at the
 * root, beside the doc, or in a folder the same line names (anywhere when the line names none).
 */
function checkSpan(repo, doc, span, folders) {
	const [path, anchor] = splitAnchor(span);
	if (!path || /[\s<>…]|^(https?:|@|-)/.test(path)) return "";
	const here = doc.includes("/") ? doc.slice(0, doc.lastIndexOf("/") + 1) : "";
	const top = (p) => repo.exists(`${p.split("/")[0]}/`);
	const missing = `${span} is not there`;

	if (path.startsWith("./") || path.startsWith("../")) return ""; // a command's argument
	// A dot and a name alone may be a file at the root (`.nvmrc`), an extension (`.md`) or a class
	// (`.wallpaper`): nothing tells them apart, so it is left alone.
	if (/^\.[^./]+$/.test(path)) return "";
	if (!path.includes("/")) {
		// A glob alone (`*.min.js`) is a pattern, not a file.
		if (!EXTENSIONS.test(path) || path.includes("*")) return "";
		const inFolders = folders
			.map((folder) => [folder, here + folder].find((f) => repo.exists(f)))
			.filter(Boolean);
		const where = repo.files.filter((file) => file === path || file.endsWith(`/${path}`));
		const file =
			where.find((f) => f === path || f === here + path) ??
			(inFolders.length
				? where.find((f) => inFolders.some((folder) => f.startsWith(folder)))
				: where[0]);
		return file ? checkAnchor(repo, file, anchor, span) : missing;
	}
	const glob = path.includes("*");
	if (!EXTENSIONS.test(path) && !path.endsWith("/") && !glob) return "";
	if ((path.endsWith("/") || glob) && !top(path)) return "";
	if (glob) return found(repo, path) || found(repo, here + path) ? "" : missing;
	const file = [path, here + path].find((p) => repo.exists(p));
	if (file) return checkAnchor(repo, file, anchor, span);
	if (path.endsWith("/")) return missing;
	// A route pattern (`og-image/[slug].png`) is not a file path.
	if (/[[\]]/.test(path)) return "";
	const partial = repo.files.find((f) => f.endsWith(`/${path}`));
	return partial ? checkAnchor(repo, partial, anchor, span) : missing;
}

function decode(text) {
	try {
		return decodeURI(text);
	} catch {
		return text;
	}
}

function splitAnchor(text) {
	const at = text.indexOf("#");
	return at < 0 ? [text, ""] : [text.slice(0, at), text.slice(at + 1)];
}

/** A markdown file's anchor names one of its headings. */
function checkAnchor(repo, file, anchor, mention) {
	if (!anchor || !/\.mdx?$/.test(file)) return "";
	return anchors(repo.read(file)).has(anchor)
		? ""
		: `${mention}: ${file} has no heading #${anchor}`;
}

/** A file or a folder of the repository, or what a glob in it matches. */
function found(repo, path) {
	if (!path.includes("*")) return repo.exists(path);
	const glob = new RegExp(
		`^${path
			.replace(/\/$/, "")
			.replace(/[.+?^${}()|[\]\\]/g, "\\$&")
			.replace(/\*\*/g, ".+")
			.replace(/\*/g, "[^/]+")}(/|$)`,
	);
	return repo.files.some((file) => glob.test(file));
}
