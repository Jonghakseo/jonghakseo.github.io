// The font subset (scripts/font-subset.mjs): which text of a built site it keeps, and that the font
// it cuts from it is a fraction of the whole.
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { scriptText, subsetFor, textOf } from "../scripts/font-subset.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));

test("a page's text: text nodes and drawn attributes, not scripts, styles or other attributes", () => {
	const text = textOf(
		"<html><head><style>p{color:red}</style><script>const 숨김 = 1;</script></head>" +
			'<body><!-- 주석 --><p class="본문" title="제목">가나 &amp; &#xAC01;&#44034;</p>' +
			'<img alt="그림" src="/a.png"><input placeholder="검색"></body></html>',
	);
	for (const kept of ["가나", "&", "각", "갂", "그림", "검색"])
		assert.ok(text.includes(kept), kept);
	for (const dropped of ["숨김", "color", "주석", "본문", "제목"])
		assert.ok(!text.includes(dropped), dropped);
});

test("a script's text: what it holds outside ASCII", () => {
	assert.equal(scriptText('label = "🇰🇷 한국어로 보기";'), "🇰🇷한국어로보기");
});

test("the subset holds what the pages show, and is a fraction of the whole font", async (t) => {
	const dir = mkdtempSync(join(tmpdir(), "font-subset-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	mkdirSync(join(dir, "fonts"));
	mkdirSync(join(dir, "_astro"));
	cpSync(
		join(root, "public/fonts/WantedSansVariable.woff2"),
		join(dir, "fonts/WantedSansVariable.woff2"),
	);
	writeFileSync(join(dir, "index.html"), "<p>똠양꿍</p>");
	writeFileSync(join(dir, "_astro/a.js"), 'x = "뷁";');
	const { font, text, subset } = await subsetFor(dir);
	for (const c of "똠양꿍뷁Aaㅎ") assert.ok(text.includes(c), c);
	assert.ok(!text.includes("힣"), "a syllable on no page");
	assert.ok(subset.length < font.length / 10, `${subset.length} of ${font.length} bytes`);
});
