// The docs an agent reads before a change point at code that is there: every path they name exists,
// and AGENTS.md maps every folder of src/, every route and every doc in docs/agents/.

const DOCS =
	/^(AGENTS\.md|README\.md|docs\/agents\/.+\.md|src\/components\/liquid-glass\/README\.md)$/;
const EXTENSIONS =
	/\.(astro|css|html|ico|jpe?g|js|json|jsonc|md|mdx|mjs|mts|pdf|png|svg|ts|tsx|ttf|webmanifest|webp|woff2?|ya?ml)$/;

export const docs = [
	{
		id: "docs/paths",
		doc: "docs/agents/guards.md",
		check(repo) {
			const tops = new Set(repo.files.filter((f) => f.includes("/")).map((f) => f.split("/")[0]));
			const problems = [];
			for (const file of repo.files.filter((f) => DOCS.test(f))) {
				const here = file.includes("/") ? file.slice(0, file.lastIndexOf("/") + 1) : "";
				for (const { path, line } of mentions(repo.read(file))) {
					if (!isPath(path, tops)) continue;
					if (!found(repo, path) && !found(repo, here + path) && !named(repo, path)) {
						problems.push({ file, line, message: `${path} is not there` });
					}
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
			const named = (text) => agents.includes(`\`${text}\``);
			const folders = new Set(
				repo.files.filter((f) => /^src\/[^/]+\//.test(f)).map((f) => f.split("/", 2).join("/")),
			);
			const routes = repo.files
				.filter((f) => f.startsWith("src/pages/"))
				.map((f) => f.slice("src/pages/".length).replace(/\.(astro|ts|js|md|mdx)$/, ""));
			const guides = repo.files.filter((f) => /^docs\/agents\/.+\.md$/.test(f));
			return [
				...[...folders].filter((folder) => !named(`${folder}/`)).map((f) => `the folder \`${f}/\``),
				...routes.filter((route) => !named(route)).map((route) => `the route \`${route}\``),
				...guides.filter((guide) => !named(guide)).map((guide) => `the doc \`${guide}\``),
			].map((what) => ({ file: "AGENTS.md", message: `name ${what}` }));
		},
	},
];

/** The `code` spans and link targets of a markdown text, outside fenced blocks, with their lines. */
function mentions(text) {
	const found = [];
	let fenced = false;
	text.split("\n").forEach((content, index) => {
		if (content.trimStart().startsWith("```")) fenced = !fenced;
		if (fenced) return;
		for (const [, path] of content.matchAll(/`([^`]+)`|\]\(([^)\s]+)\)/g)) {
			if (path) found.push({ path, line: index + 1 });
		}
		for (const [, link] of content.matchAll(/\]\(([^)\s]+)\)/g)) {
			found.push({ path: link, line: index + 1 });
		}
	});
	return found;
}

/**
 * Whether a mention is a path in this repository: a file (it has an extension) or a folder (it ends
 * in /) under one of its top folders, or a file name alone. Not a URL, a package (`@ui-sdk/core`), an
 * alias (`@/utils`), a placeholder (`post/<slug>/index.md`), an extension (`.md`), a rule
 * (`docs/map`) or a command.
 */
function isPath(text, tops) {
	if (/[\s<>…]|^(https?:|@|#|-|\.\.?\/)/.test(text) || /^\.\w+$/.test(text)) return false;
	if (!text.includes("/")) return EXTENSIONS.test(text);
	return (
		tops.has(text.split("/")[0]) &&
		(EXTENSIONS.test(text) || text.endsWith("/") || text.includes("*"))
	);
}

/** A file name given alone, in a list under its folder: some file of the repository has it. */
function named(repo, path) {
	return (
		!path.includes("/") && repo.files.some((file) => file.endsWith(`/${path}`) || file === path)
	);
}

/** A file or a folder of the repository, or what a glob in it matches. */
function found(repo, path) {
	const clean = path.replace(/#.*$/, "").replace(/\/$/, "");
	if (!clean.includes("*")) return repo.exists(clean);
	const glob = new RegExp(
		`^${clean
			.replace(/[.+?^${}()|[\]\\]/g, "\\$&")
			.replace(/\*\*/g, ".+")
			.replace(/\*/g, "[^/]+")}$`,
	);
	return repo.files.some((file) => glob.test(file));
}
