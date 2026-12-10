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
				.filter(({ file }) => file.endsWith(".astro"))
				.flatMap(({ file, blocks }) =>
					blocks
						.filter((block) => !block.includes("@reference"))
						.flatMap((block) =>
							lineOf(block, /@apply\b/).map((line) => ({
								file,
								line,
								message:
									'a <style> that uses @apply needs @reference "…/styles/global.css"; at its top',
							})),
						),
				),
	},
	{
		id: "css/important-utility",
		doc: DOC,
		check: (repo) =>
			repo.own
				.filter((file) => /\.(astro|tsx?|css)$/.test(file))
				.flatMap((file) =>
					lineOf(repo.read(file), IMPORTANT_UTILITY).map((line) => ({
						file,
						line,
						message:
							"no ! on a background, border, shadow, ring or backdrop utility: it is an !important in a layer, beats the kit's [data-glass-ready] rule that clears those, and the fallback look stays behind drawn glass",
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
 * The CSS in each file: a stylesheet whole, an Astro file's <style> blocks (its frontmatter and HTML
 * comments left out). Everything else and every CSS comment is blanked, newlines kept, so a match's
 * line is its line in the file. `blocks` holds each <style> block alone, blanked the same way.
 */
function stylesheets(repo) {
	return repo.own
		.filter((file) => /\.(css|astro)$/.test(file))
		.map((file) => {
			let text = repo.read(file);
			let blocks = [text];
			if (file.endsWith(".astro")) {
				text = text.replace(/^---\r?\n[^]*?\r?\n---/, blank).replace(/<!--[^]*?-->/g, blank);
				// Split on a capturing group: the odd parts are the <style> blocks.
				const parts = text.split(/(<style\b[^>]*>[^]*?<\/style>)/);
				blocks = parts.flatMap((part, index) =>
					index % 2 ? [blank(parts.slice(0, index).join("")) + part] : [],
				);
				text = parts.map((part, index) => (index % 2 ? part : blank(part))).join("");
			}
			const uncomment = (css) => css.replace(/\/\*[^]*?\*\//g, blank);
			return { file, text: uncomment(text), blocks: blocks.map(uncomment) };
		});
}

const blank = (text) => text.replace(/[^\n]/g, " ");

function lineOf(text, pattern) {
	return text.split("\n").flatMap((line, index) => (pattern.test(line) ? [index + 1] : []));
}

/**
 * A Tailwind important modifier on the utilities whose properties the kit's `[data-glass-ready]` rule
 * (src/components/liquid-glass/glass-layer.tsx) clears: `!bg-x`, `sm:!bg-x`, `@apply !bg-x` before,
 * or `bg-x!` after (then whitespace, a quote, a backtick, `;` or the line's end).
 */
const IMPORTANT_UTILITY =
	/(?:^|[\s"'`:])!(?:bg|border|shadow|ring|backdrop)(?:-|(?=[\s"'`]|$))|(?:^|[\s"'`:])(?:bg|border|shadow|ring|backdrop)(?:-[^\s"'`;]*)?!(?=[\s"'`;]|$)/;
