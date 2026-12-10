// The site's text font, cut down after the build to the characters the built pages hold.
//
// Wanted Sans (public/fonts/WantedSansVariable.woff2) has all 11,172 Hangul syllables and weighs
// 1.3 MB; the pages use about a thousand characters, about a tenth of that. Once Astro has written
// the pages, this integration collects every character in them, and in the client scripts (the
// language toggle puts text on the page too), and writes the font with only those beside the whole
// one (FONT, SUBSET below). src/styles/theme.css declares the cut-down font after the whole one, so
// a browser takes each character from it first and fetches the whole font only for a character it
// lacks: text typed into search, say. `pnpm dev` has no subset: it answers for it with the whole font.
// (At build Vite says the subset's URL didn't resolve: the file is written after Vite is done.)
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const FONT = "fonts/WantedSansVariable.woff2";
const SUBSET = "fonts/WantedSans-subset.woff2";

const range = (from, to) =>
	String.fromCharCode(...Array.from({ length: to - from + 1 }, (_, i) => from + i));
/** Always kept: what anyone may type into search, and the jamo a Korean keyboard shows while typing. */
const TYPED = range(0x20, 0x7e) + range(0xa0, 0xff) + range(0x3131, 0x318e);

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };

/** The text a page shows: its text nodes, and the attributes a browser draws. */
export function textOf(html) {
	return html
		.replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, " ")
		.replace(/<!--[\s\S]*?-->/g, " ")
		.replace(/<[^>]*>/g, (tag) =>
			[...tag.matchAll(/\s(?:alt|placeholder|value)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)]
				.map((m) => ` ${m[1] ?? m[2]} `)
				.join(""),
		)
		.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, dec, hex, name) =>
			dec || hex ? String.fromCodePoint(dec ? +dec : parseInt(hex, 16)) : (entities[name] ?? whole),
		);
}

/** What a client script may put on the page: the characters outside ASCII in its strings. */
export function scriptText(js) {
	return [...js].filter((c) => c.codePointAt(0) > 0x7f).join("");
}

async function filesIn(dir, ext) {
	const entries = await readdir(dir, { recursive: true, withFileTypes: true });
	return entries
		.filter((e) => e.isFile() && e.name.endsWith(ext))
		.map((e) => path.join(e.parentPath, e.name));
}

/** The characters of the built site in `root`, and the subset of the font that holds them. */
export async function subsetFor(root) {
	const chars = new Set(TYPED);
	const add = (text) => {
		for (const c of text) if (!/\s/.test(c)) chars.add(c);
	};
	for (const file of await filesIn(root, ".html")) add(textOf(await readFile(file, "utf8")));
	for (const file of await filesIn(path.join(root, "_astro"), ".js"))
		add(scriptText(await readFile(file, "utf8")));
	const font = await readFile(path.join(root, FONT));
	const text = [...chars].sort().join("");
	// Glyph names kept (about 4 KB): without them Chrome on macOS draws small text a shade lighter
	// than with the whole font. With them the two draw the same, pixel for pixel.
	const subset = await subsetFont(font, text, { targetFormat: "woff2", glyphNames: true });
	return { font, text, subset };
}

export default function fontSubset() {
	return {
		name: "font-subset",
		hooks: {
			"astro:server:setup": ({ server }) => {
				const whole = fileURLToPath(new URL(`../public/${FONT}`, import.meta.url));
				server.middlewares.use(`/${SUBSET}`, async (_req, res) => {
					res.setHeader("content-type", "font/woff2");
					res.end(await readFile(whole));
				});
			},
			"astro:build:done": async ({ dir, logger }) => {
				const root = fileURLToPath(dir);
				const { font, text, subset } = await subsetFor(root);
				await writeFile(path.join(root, SUBSET), subset);
				const kb = (b) => `${Math.round(b.length / 1024)} KB`;
				logger.info(`${SUBSET}: ${[...text].length} characters, ${kb(subset)} of ${kb(font)}`);
			},
		},
	};
}
