// The guard's own test: each rule, broken once in a small repository outside this one, fails the
// guard with its id. A new rule gets a case here.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

// The rules' docs, with the headings they point at; the real docs name files this repository lacks.
const BASE = {
	"AGENTS.md": "# AGENTS\n\n`src/components/`, `docs/agents/guards.md`, `docs/agents/css.md`\n",
	"README.md": "# README\n\n## 번역본\n",
	"docs/agents/guards.md": "# 가드\n\n## budgets\n\n## generated\n",
	"docs/agents/css.md": "# CSS\n",
	"src/components/liquid-glass/README.md": "# Kit\n",
	".oxfmtrc.json": '{"ignorePatterns": []}\n',
};

const CASES = {
	"css/no-webkit-backdrop": { "src/a.css": "a {\n\t-webkit-backdrop-filter: none;\n}\n" },
	"css/no-important": { "src/a.css": "a {\n\tcolor: red !important;\n}\n" },
	"css/apply-needs-reference": {
		"src/A.astro": "<style>\n\ta {\n\t\t@apply p-2;\n\t}\n</style>\n",
	},
	"css/important-utility": { "src/B.tsx": 'export const c = "p-2 !bg-white";\n' },
	"budgets/size": { "src/big.ts": "export {};\n".repeat(301) },
	"generated/listed": { ".gitattributes": "x.txt linguist-generated\n", "x.txt": "x\n" },
	"kit/pristine": { "src/components/liquid-glass/engine.ts": "export {};\n" },
	"content/translations": {
		"src/content/post/a/index.md": '---\ntitle: "A"\ntranslationSlug: "nope"\n---\n',
	},
	"docs/paths": { "README.md": "# README\n\n## 번역본\n\n`scripts/nope.mjs`\n" },
	"docs/map": { "src/utils/x.ts": "export {};\n" },
};

function fixture(t) {
	const dir = mkdtempSync(join(tmpdir(), "guard-test-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	cpSync(join(root, "scripts/guard.mjs"), join(dir, "scripts/guard.mjs"));
	cpSync(join(root, "scripts/guard"), join(dir, "scripts/guard"), { recursive: true });
	write(dir, BASE);
	execFileSync("git", ["init", "-q"], { cwd: dir });
	return dir;
}

function write(dir, files) {
	for (const [file, text] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, file)), { recursive: true });
		writeFileSync(join(dir, file), text);
	}
}

function guard(dir, ...args) {
	const { status, stdout, stderr } = spawnSync("node", ["scripts/guard.mjs", ...args], {
		cwd: dir,
		encoding: "utf8",
	});
	return { status, output: stdout + stderr };
}

test("the base fixture passes", (t) => {
	const { status, output } = guard(fixture(t));
	assert.equal(status, 0, output);
});

for (const [id, files] of Object.entries(CASES)) {
	test(`a violation of ${id} fails the guard`, (t) => {
		const dir = fixture(t);
		write(dir, files);
		const { status, output } = guard(dir);
		assert.equal(status, 1, output);
		assert.match(output, new RegExp(`\\[${id}, see `));
	});
}

test("--cached checks the staged file, not the working copy", (t) => {
	const dir = fixture(t);
	write(dir, CASES["css/no-important"]);
	execFileSync("git", ["add", "-A"], { cwd: dir });
	write(dir, { "src/a.css": "a {\n\tcolor: red;\n}\n" });
	assert.equal(guard(dir).status, 0);
	const { status, output } = guard(dir, "--cached");
	assert.equal(status, 1, output);
	assert.match(output, /\[css\/no-important, see /);
});
