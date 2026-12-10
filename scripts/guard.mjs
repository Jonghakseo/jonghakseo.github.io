// Checks what lint can't see: the rules of this codebase that a tool can hold, so that no one has to
// read them before a change, only when a change breaks one. Each problem names its rule and the doc
// that explains it. Fast enough to run on every commit (lefthook.yml).
//
//   pnpm guard                the working tree: tracked files, and new ones not ignored
//   pnpm guard --cached       only the files in the index (the pre-commit hook)
//   pnpm guard --record-kit   after upgrading the Liquid Glass kit: record its files as copied
//
// A line opts out of one rule with a comment naming it and saying why, on that line or on a
// comment-only line above it: `guard-allow css/no-important: <why>`.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { budgets } from "./guard/budgets.mjs";
import { content } from "./guard/content.mjs";
import { css } from "./guard/css.mjs";
import { docs } from "./guard/docs.mjs";
import { generated } from "./guard/generated.mjs";
import { anchors } from "./guard/headings.mjs";
import { kit, recordKit } from "./guard/kit.mjs";

const rules = [...css, ...budgets, ...generated, ...kit, ...content, ...docs];

const KIT = "src/components/liquid-glass/";
/** Files not worth reading as text in one go from the index; read alone if a rule asks. */
const BINARY = /\.(gif|ico|jpe?g|pdf|png|ttf|webp|woff2?)$/;

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const cached = process.argv.includes("--cached");
let repo = createRepo({ cached });
if (process.argv.includes("--record-kit")) {
	const count = recordKit(repo);
	console.log(`guard: recorded ${count} kit files in src/components/liquid-glass/MANIFEST.json`);
	// The checks below read MANIFEST.json as it is now.
	repo = createRepo({ cached });
}

const problems = [];
for (const rule of rules) {
	const missing = missingDoc(rule.doc);
	if (missing) problems.push({ rule, file: "scripts/guard", message: missing });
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
 * The files a rule looks at, as git lists them: the working tree (tracked files and new ones not
 * ignored), or with --cached the index, read from the index so a commit is checked as it will be.
 * `own` leaves out what this codebase doesn't write by hand: the kit, generated files
 * (.gitattributes, linguist-generated) and the posts.
 */
function createRepo({ cached }) {
	const blobs = new Map();
	if (cached) {
		for (const entry of git("ls-files", "-s", "-z")) {
			const [, mode, id, path] = entry.match(/^(\d+) (\w+) \d\t([^]*)$/);
			if (mode !== "160000") blobs.set(path, id);
		}
	}
	const files = cached
		? [...blobs.keys()].sort()
		: [...new Set(git("ls-files", "-z", "--cached", "--others", "--exclude-standard"))]
				.filter((file) => existsSync(file))
				.sort();
	const listed = new Set(files);
	const folders = new Set(
		files.flatMap((file) =>
			file
				.split("/")
				.slice(0, -1)
				.map((_, index, parts) => parts.slice(0, index + 1).join("/")),
		),
	);
	/** A listed file, or a folder that holds one. Case-sensitive, as on Linux CI. */
	const exists = (path) => listed.has(path) || folders.has(path.replace(/\/$/, ""));

	const contents = new Map();
	const bytes = (file) => {
		if (!contents.has(file)) {
			if (!cached) contents.set(file, readFileSync(file));
			else {
				if (!contents.size) prefetch([...blobs].filter(([path]) => !BINARY.test(path)));
				if (!contents.has(file)) prefetch([[file, blobs.get(file)]]);
			}
		}
		return contents.get(file);
	};
	/** Reads blobs from the index with one `git cat-file --batch`. */
	const prefetch = (entries) => {
		const out = execFileSync("git", ["cat-file", "--batch"], {
			input: entries.map(([, id]) => id).join("\n") + "\n",
			maxBuffer: 1 << 30,
		});
		let at = 0;
		for (const [path] of entries) {
			const header = out.subarray(at, out.indexOf(10, at)).toString();
			const size = Number(header.split(" ")[2]);
			const start = at + header.length + 1;
			contents.set(path, out.subarray(start, start + size));
			at = start + size + 1;
		}
	};
	const texts = new Map();
	const read = (file) => {
		if (!texts.has(file)) texts.set(file, bytes(file).toString("utf8"));
		return texts.get(file);
	};

	const generated = new Set(
		(exists(".gitattributes") ? read(".gitattributes") : "")
			.split("\n")
			.filter((line) => /\slinguist-generated(\s|=true|$)/.test(line))
			.map((line) => line.split(/\s+/)[0]),
	);
	const own = files.filter(
		(file) => !file.startsWith(KIT) && !file.startsWith("src/content/") && !generated.has(file),
	);
	return { files, own, generated, kit: KIT, read, bytes, exists, git };
}

/** A git command's output, split on NUL with -z, else on lines. */
function git(...args) {
	return execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 26 })
		.split(args.includes("-z") ? "\0" : "\n")
		.filter(Boolean);
}

/** Why a rule's doc (`file` or `file#anchor`) can't be read, if it can't. */
function missingDoc(doc) {
	const [file, anchor] = doc.split("#");
	if (!repo.exists(file)) return `rule's doc ${doc} is missing`;
	if (anchor && !anchors(repo.read(file)).has(anchor)) {
		return `rule's doc ${doc}: ${file} has no heading #${anchor}`;
	}
	return "";
}

/**
 * Whether a line opts out of a rule: `guard-allow <id>: <why>` on the line, or on a comment-only line
 * above it. Without a why it does not count.
 */
function allowed({ file, line }, id) {
	if (!line || !repo.exists(file)) return false;
	const lines = repo.read(file).split("\n");
	const escaped = id.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
	const allow = new RegExp(`guard-allow ${escaped}:\\s*(?!\\*/|-->)[^\\s*]`);
	const above = lines[line - 2] ?? "";
	return (
		allow.test(lines[line - 1] ?? "") ||
		(/^\s*(\/\/|\/\*|\*|<!--|\{\/\*)/.test(above) && allow.test(above))
	);
}
