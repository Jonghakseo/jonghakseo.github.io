// The headings of a markdown file as link anchors (`guards.md#budgets`), named the way GitHub names
// them, so a rule's doc and a doc's links can point at a section that is there.

/** The anchors of a markdown text's headings, outside fenced blocks. */
export function anchors(text) {
	const seen = new Map();
	const found = new Set();
	for (const { content } of prose(text)) {
		const heading = content.match(/^ {0,3}#{1,6}\s+(.*?)\s*#*\s*$/)?.[1];
		if (heading === undefined) continue;
		const base = slug(heading);
		const count = seen.get(base) ?? 0;
		seen.set(base, count + 1);
		found.add(count ? `${base}-${count}` : base);
	}
	return found;
}

/**
 * GitHub's anchor for a heading, and Astro's slug for a post's folder (github-slugger): lower case,
 * punctuation dropped, spaces as hyphens.
 */
export function slug(heading) {
	return heading
		.toLowerCase()
		.replace(/[^\p{L}\p{M}\p{N}_\s-]/gu, "")
		.replace(/\s/g, "-");
}

/** The lines of a markdown text that are not in a fenced block (``` or ~~~), with their numbers. */
export function prose(text) {
	const lines = [];
	let fence = "";
	text.split("\n").forEach((content, index) => {
		const marker = content.match(/^\s*(`{3,}|~{3,})/)?.[1];
		if (marker && (!fence || (marker[0] === fence[0] && marker.length >= fence.length))) {
			fence = fence ? "" : marker;
			return;
		}
		if (!fence) lines.push({ content, line: index + 1 });
	});
	return lines;
}
