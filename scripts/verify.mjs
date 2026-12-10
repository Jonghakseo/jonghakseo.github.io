// Every check CI runs before the build, one after another, saying little: a step that passes is one
// line; one that fails shows the end of its output and where the whole of it is. Steps go on after a
// failure, so one run shows every problem.
//
//   pnpm verify             every step
//   pnpm verify lint guard  only these
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stripVTControlCharacters } from "node:util";

/** Step name: the package.json script it runs. Quick ones first. */
const STEPS = {
	lint: "lint",
	format: "format:check",
	guard: "guard",
	generated: "generated:check",
	knip: "knip",
	types: "check",
	test: "test",
};
const TAIL = 30;

const asked = process.argv.slice(2);
const unknown = asked.filter((name) => !(name in STEPS));
if (unknown.length) {
	console.error(`verify: no step ${unknown.join(", ")} (steps: ${Object.keys(STEPS).join(", ")})`);
	process.exit(2);
}

let failed = 0;
for (const name of asked.length ? asked : Object.keys(STEPS)) {
	const started = Date.now();
	const { code, output } = await run("pnpm", ["-s", "run", STEPS[name]]);
	const seconds = ((Date.now() - started) / 1000).toFixed(1);
	if (code === 0) {
		console.log(`✓ ${name} ${seconds}s`);
		continue;
	}
	failed++;
	const log = join(tmpdir(), `verify-${name}.log`);
	writeFileSync(log, output);
	const lines = output.trimEnd().split("\n");
	console.log(`✗ ${name} ${seconds}s (exit ${code}, whole output: ${log})`);
	if (lines.length > TAIL) console.log(`  … ${lines.length - TAIL} lines above`);
	for (const line of lines.slice(-TAIL)) console.log(`  ${line}`);
}
process.exitCode = failed ? 1 : 0;

function run(command, args) {
	return new Promise((resolve) => {
		const child = spawn(command, args, {
			env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" },
		});
		let output = "";
		child.stdout.on("data", (data) => (output += data));
		child.stderr.on("data", (data) => (output += data));
		// Some tools colour their output whatever the environment says: the codes are noise in a log.
		child.on("close", (code) => resolve({ code, output: stripVTControlCharacters(output) }));
	});
}
