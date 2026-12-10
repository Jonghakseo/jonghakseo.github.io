import { defineConfig } from "astro/config";
import fs from "fs";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import remarkUnwrapImages from "remark-unwrap-images";
import { remarkReadingTime } from "./src/utils/remark-reading-time.mjs";
import fontSubset from "./scripts/font-subset.mjs";
import { visit } from "unist-util-visit";
import type { Element, Root } from "hast";

// https://astro.build/config
export default defineConfig({
	// ! Please remember to replace the following site property with your own domain
	site: "https://jonghakseo.github.io/",
	prefetch: true,
	// The stylesheet comes inside each page, not as a file the page then asks for: on a slow link the
	// first paint no longer waits a round trip for it (FCP halved over emulated slow 4G). A page swap
	// (ClientRouter) brings it again with the page, about 15 KB compressed.
	build: { inlineStylesheets: "always" },
	markdown: {
		remarkPlugins: [remarkUnwrapImages, remarkReadingTime],
		rehypePlugins: [rehypeMediaLoading],
		remarkRehype: { footnoteLabelProperties: { className: [""] } },
		shikiConfig: {
			theme: "dracula",
			wrap: true,
		},
	},
	integrations: [
		mdx({}),
		react(),
		sitemap({
			filter: (page) => !page.includes("/translations/"),
		}),
		icon(),
		fontSubset(),
	],
	vite: {
		plugins: [tailwindcss(), rawFonts([".ttf", ".woff"])],
		optimizeDeps: {
			exclude: ["@resvg/resvg-js"],
		},
	},
});

function rawFonts(ext: Array<string>) {
	return {
		name: "vite-plugin-raw-fonts",
		transform(_: string, id: string) {
			if (ext.some((e) => id.endsWith(e))) {
				const buffer = fs.readFileSync(id);
				return {
					code: `export default ${JSON.stringify(buffer)}`,
					map: null,
				};
			}
			return null;
		},
	};
}

/** An image in the first blocks of an article is in its first screen, on a phone too. */
const OPENING_BLOCKS = 3;

// Rehype plugin: images and embeds load lazily (loading="lazy", decoding="async"), except an
// article's first image when it opens the article. That one is in the first screen and often the
// largest thing in it (the LCP), so it is fetched at once and ahead of the other images.
function rehypeMediaLoading() {
	return (tree: Root) => {
		let lead: Element | undefined;
		for (const block of tree.children
			.filter((node) => node.type === "element")
			.slice(0, OPENING_BLOCKS)) {
			visit(block, "element", (node) => {
				if (node.tagName === "img") lead ??= node;
			});
			if (lead) break;
		}
		visit(tree, "element", (node) => {
			if (node.tagName !== "img") return;
			node.properties.loading ??= node === lead ? "eager" : "lazy";
			node.properties.decoding ??= "async";
			// Lower case, the attribute's own name: Astro hands a local image's properties to getImage,
			// which reads `fetchpriority` (and would add its own "auto" beside a `fetchPriority`).
			if (node === lead) node.properties.fetchpriority ??= "high";
		});
		// An embed written as HTML (a video) is still raw HTML here. A YouTube player is over 1 MB of
		// script: it comes when the reader nears it.
		visit(tree, "raw", (node) => {
			node.value = node.value.replace(/<iframe\b(?![^>]*\sloading=)/gi, '<iframe loading="lazy"');
		});
	};
}
