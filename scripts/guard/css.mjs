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
				.filter((file) => /\.(astro|tsx?)$/.test(file))
				.flatMap((file) =>
					importantUtilities(repo.read(file)).map((line) => ({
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

const GUARDED = /^(bg|border|shadow|ring|backdrop)(-|$)/;

/**
 * The lines with a Tailwind important modifier (`!bg-white`, `bg-white!`, `sm:!border`) on a utility
 * the kit's [data-glass-ready] rule clears. Classes are looked for in string literals only, so code
 * such as `!shadow` (not) is left alone, and comments are blanked first so an apostrophe in one
 * doesn't open a string; `!px-0` and other utilities are fine.
 */
function importantUtilities(source) {
	const text = source
		.replace(/\/\*[^]*?\*\/|<!--[^]*?-->/g, blank)
		.replace(/(^|\s)\/\/.*$/gm, (comment) => blank(comment));
	const lines = [];
	for (const literal of text.matchAll(/"[^"\n]*"|'[^'\n]*'|`[^`]*`/g)) {
		let at = literal.index;
		for (const token of literal[0].split(/(\s+)/)) {
			const utility = splitVariants(token.replace(/^["'`]|["'`]$/g, "")).at(-1) ?? "";
			const important = utility.startsWith("!")
				? utility.slice(1)
				: utility.endsWith("!")
					? utility.slice(0, -1)
					: "";
			if (GUARDED.test(important)) lines.push(lineAt(text, at));
			at += token.length;
		}
	}
	return [...new Set(lines)];
}

/** A class's variants and utility: `[&_svg]:!size-7` → `[&_svg]`, `!size-7`. */
function splitVariants(token) {
	const parts = [""];
	let depth = 0;
	for (const char of token) {
		if (char === "[" || char === "(") depth++;
		if (char === "]" || char === ")") depth--;
		if (char === ":" && depth === 0) parts.push("");
		else parts[parts.length - 1] += char;
	}
	return parts;
}

const lineAt = (text, index) => text.slice(0, index).split("\n").length;
