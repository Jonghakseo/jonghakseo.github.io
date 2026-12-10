// How big a file may grow before it is split: a file is read whole for a change to any part of it.
// budgets.json holds a limit per extension (lines or bytes), and per file where there is a reason,
// given as `why`.
import { extname } from "node:path";

const CONFIG = "scripts/guard/budgets.json";

export const budgets = [
	{
		id: "budgets/size",
		doc: "docs/agents/guards.md#budgets",
		check(repo) {
			const config = JSON.parse(repo.read(CONFIG));
			const problems = [];
			for (const [file, limit] of Object.entries(config.files)) {
				if (!limit.why) problems.push({ file: CONFIG, message: `${file}: give its budget a why` });
				if (!repo.exists(file))
					problems.push({ file: CONFIG, message: `${file} is gone: drop it` });
			}
			for (const file of repo.own) {
				const limit = config.files[file] ?? config.limits[extname(file)];
				if (!limit) continue;
				const unit = "bytes" in limit ? "bytes" : "lines";
				const size = measure(repo.read(file), unit);
				if (size > limit[unit]) {
					problems.push({
						file,
						message: `${size} ${unit}, over its budget of ${limit[unit]}${limit.why ? ` (${limit.why})` : ""}: split it by concern`,
					});
				}
			}
			return problems;
		},
	},
];

function measure(text, unit) {
	if (unit === "bytes") return Buffer.byteLength(text);
	return text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
}
