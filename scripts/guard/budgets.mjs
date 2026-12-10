// How big a file may grow before it is split: a file is read whole for a change to any part of it.
// budgets.json holds a limit per extension, and per file where there is a reason, given as `why`; a
// file's limit is in its extension's unit (lines or bytes), so the two can be compared.
import { extname } from "node:path";
import config from "./budgets.json" with { type: "json" };

const CONFIG = "scripts/guard/budgets.json";

export const budgets = [
	{
		id: "budgets/size",
		doc: "docs/agents/guards.md#budgets",
		check(repo) {
			const problems = [];
			for (const [file, limit] of Object.entries(config.files)) {
				const usual = config.limits[extname(file)];
				if (usual && unit(limit) !== unit(usual)) {
					problems.push({
						file: CONFIG,
						message: `${file}: give its budget in ${unit(usual)}, as for ${extname(file)} files`,
					});
				}
				if (!limit.why) problems.push({ file: CONFIG, message: `${file}: give its budget a why` });
				if (!repo.exists(file))
					problems.push({ file: CONFIG, message: `${file} is gone: drop it` });
			}
			for (const file of repo.own) {
				const usual = config.limits[extname(file)];
				const limit = config.files[file] ?? usual;
				if (!limit) continue;
				const size = measure(repo.read(file), unit(limit));
				if (size > max(limit)) {
					problems.push({
						file,
						message: `${size} ${unit(limit)}, over its budget of ${max(limit)}${limit.why ? ` (${limit.why})` : ""}: split it by concern`,
					});
				} else if (loosens(limit, usual) && size <= max(usual)) {
					problems.push({
						file: CONFIG,
						message: `${file} fits the budget for ${extname(file)} files now: drop its entry`,
					});
				}
			}
			return problems;
		},
	},
];

const unit = (limit) => ("bytes" in limit ? "bytes" : "lines");
const max = (limit) => limit[unit(limit)];
/** A file's own budget that allows more than its extension's: an exception, needed only while it is big. */
const loosens = (limit, usual) =>
	usual && limit !== usual && unit(limit) === unit(usual) && max(limit) > max(usual);

function measure(text, unit) {
	if (unit === "bytes") return Buffer.byteLength(text);
	return text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
}
