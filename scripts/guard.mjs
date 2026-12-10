// Checks what lint can't see: the rules of this codebase that a tool can hold, so that no one has to
// read them before a change, only when a change breaks one. Each problem names its rule and the doc
// that explains it. Fast enough to run on every commit (lefthook.yml).
//
//   pnpm guard                the working tree: tracked files, and new ones not ignored
//   pnpm guard --cached       only the files in the index (the pre-commit hook)
//   pnpm guard --record-kit   after upgrading the Liquid Glass kit: record its files as copied
//
// A line opts out of one rule with a comment naming it, on that line or the one above:
// `guard-allow css/no-important: <why>`.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { budgets } from "./guard/budgets.mjs";
import { content } from "./guard/content.mjs";
import { css } from "./guard/css.mjs";
import { docs } from "./guard/docs.mjs";
import { generated } from "./guard/generated.mjs";
import { kit, recordKit } from "./guard/kit.mjs";

const rules = [...css, ...budgets, ...generated, ...kit, ...content, ...docs];

const KIT = "src/components/liquid-glass/";

process.chdir(new URL("..", import.meta.url).pathname);
const repo = createRepo({ cached: process.argv.includes("--cached") });
if (process.argv.includes("--record-kit")) {
	console.log(
		`guard: recorded ${recordKit(repo)} kit files in src/components/liquid-glass/MANIFEST.json`,
	);
}

const problems = [];
for (const rule of rules) {
	if (!existsSync(rule.doc.split("#")[0])) {
		problems.push({ rule, file: "scripts/guard", message: `rule's doc ${rule.doc} is missing` });
	}
	for (const found of await rule.check(repo)) {
		if (!allowed(found, rule.id)) problems.push({ rule, ...found });
	}
}

if (!problems.length) {
	console.log(`guard: ok (${rules.length} rules, ${repo.files.length} files)`);
} else {
	console.log(`guard: ${problems.length} problem${problems.length > 1 ? "s" : ""}`);
	for (const { rule, file, line, message } of problems) {
		console.log(`  ${file}${line ? `:${line}` : ""}  ${message}  [${rule.id}, see ${rule.doc}]`);
	}
	process.exitCode = 1;
}

/**
 * The files a rule looks at. `own` leaves out what this codebase doesn't write by hand: the kit,
 * generated files (.gitattributes, linguist-generated) and the posts.
 */
function createRepo({ cached }) {
	const listed = git("ls-files", "--cached", ...(cached ? [] : ["--others", "--exclude-standard"]));
	const files = [...new Set(listed)].filter((file) => existsSync(file)).sort();
	const generated = new Set(
		readIfExists(".gitattributes")
			.split("\n")
			.filter((line) => /\slinguist-generated(\s|=true|$)/.test(line))
			.map((line) => line.split(/\s+/)[0]),
	);
	const own = files.filter(
		(file) => !file.startsWith(KIT) && !file.startsWith("src/content/") && !generated.has(file),
	);
	const texts = new Map();
	const read = (file) => {
		if (!texts.has(file)) texts.set(file, readFileSync(file, "utf8"));
		return texts.get(file);
	};
	return { files, own, generated, kit: KIT, read, exists: existsSync, git };
}

function git(...args) {
	return execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);
}

function readIfExists(file) {
	return existsSync(file) ? readFileSync(file, "utf8") : "";
}

function allowed({ file, line }, id) {
	if (!line || !existsSync(file)) return false;
	const lines = repo.read(file).split("\n");
	return [lines[line - 1], lines[line - 2]].some((text) => text?.includes(`guard-allow ${id}`));
}
