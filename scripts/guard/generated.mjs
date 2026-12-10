// Generated files are listed once, as linguist-generated in .gitattributes. Their scripts write them,
// never a hand: the formatter leaves them alone (.oxfmtrc.json), and searches skip them (.ignore), so
// what a search finds is the script. The lists agree both ways: a file left out of searches or of
// formatting is a generated one. Whether each still matches its script is `pnpm generated:check`.

export const generated = [
	{
		id: "generated/listed",
		doc: "docs/agents/guards.md#generated",
		check(repo) {
			// An entry may be anchored with a leading /: compared without it.
			const formatter = (JSON.parse(repo.read(".oxfmtrc.json")).ignorePatterns ?? []).map((entry) =>
				entry.replace(/^\//, ""),
			);
			const searches = repo.exists(".ignore")
				? repo
						.read(".ignore")
						.split("\n")
						.map((line) => line.trim())
						.filter((line) => line && !line.startsWith("#"))
						.map((line) => line.replace(/^\//, ""))
				: [];
			const problems = [];
			for (const file of repo.generated) {
				if (!repo.exists(file)) {
					problems.push({ file: ".gitattributes", message: `${file} is gone: drop it` });
				}
				if (!formatter.includes(file)) {
					problems.push({ file: ".oxfmtrc.json", message: `add ${file} to ignorePatterns` });
				}
				if (!searches.includes(file)) problems.push({ file: ".ignore", message: `add /${file}` });
			}
			const unlisted = (file) => !repo.generated.has(file);
			// A folder or a glob is not one file: those are left alone.
			const isFile = (entry) => !/[*?[\]!]|\/$/.test(entry) && !repo.exists(`${entry}/`);
			for (const entry of searches.filter(isFile).filter(unlisted)) {
				problems.push({
					file: ".ignore",
					message: `${entry} is left out of searches but not generated: list it in .gitattributes or drop it`,
				});
			}
			for (const entry of formatter
				.filter((entry) => repo.files.includes(entry))
				.filter(unlisted)) {
				problems.push({
					file: ".oxfmtrc.json",
					message: `${entry} is left out of formatting but not generated: list it in .gitattributes or drop it`,
				});
			}
			return problems;
		},
	},
];
