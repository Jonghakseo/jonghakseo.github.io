// CSS pitfalls of this setup: Tailwind 4's cascade layers, its build, and the kit's fallback look.

const DOC = "docs/agents/css.md";

export const css = [
	{
		id: "css/no-webkit-backdrop",
		doc: DOC,
		check: (repo) =>
			matches(
				repo,
				/-webkit-backdrop-filter/,
				"write backdrop-filter once, unprefixed: beside a prefixed copy the build drops it and Chrome loses the blur",
			),
	},
	{
		id: "css/no-important",
		doc: DOC,
		check: (repo) =>
			matches(
				repo,
				/!\s*important/,
				"no !important: in a layer it beats every rule outside one, the kit's [data-glass-ready] too, and the fallback look stays behind drawn glass",
			),
	},
	{
		id: "css/apply-needs-reference",
		doc: DOC,
		check: (repo) =>
			stylesheets(repo)
				.filter(({ file, text }) => file.endsWith(".astro") && !text.includes("@reference"))
				.flatMap(({ file, text }) =>
					lineOf(text, /@apply\b/).map((line) => ({
						file,
						line,
						message:
							'a <style> that uses @apply needs @reference "…/styles/global.css"; at its top',
					})),
				),
	},
];

function matches(repo, pattern, message) {
	return stylesheets(repo).flatMap(({ file, text }) =>
		lineOf(text, pattern).map((line) => ({ file, line, message })),
	);
}

/**
 * The CSS in each file: a stylesheet whole, an Astro file's <style> blocks. Everything else and every
 * comment is blanked, newlines kept, so a match's line is its line in the file.
 */
function stylesheets(repo) {
	return repo.own
		.filter((file) => /\.(css|astro)$/.test(file))
		.map((file) => {
			let text = repo.read(file);
			if (file.endsWith(".astro")) {
				// Split on a capturing group: the odd parts are the <style> blocks.
				const parts = text.split(/(<style\b[^>]*>[^]*?<\/style>)/);
				text = parts.map((part, index) => (index % 2 ? part : blank(part))).join("");
			}
			return { file, text: text.replace(/\/\*[^]*?\*\//g, blank) };
		});
}

const blank = (text) => text.replace(/[^\n]/g, " ");

function lineOf(text, pattern) {
	return text.split("\n").flatMap((line, index) => (pattern.test(line) ? [index + 1] : []));
}
