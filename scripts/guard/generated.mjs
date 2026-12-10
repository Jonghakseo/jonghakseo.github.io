// Generated files are listed once, as linguist-generated in .gitattributes. Their scripts write them,
// never a hand: the formatter leaves them alone (.oxfmtrc.json), and searches skip them (.ignore), so
// what a search finds is the script. Whether each still matches its script is `pnpm generated:check`.

export const generated = [
	{
		id: "generated/listed",
		doc: "docs/agents/guards.md#generated",
		check(repo) {
			const formatter = JSON.parse(repo.read(".oxfmtrc.json")).ignorePatterns;
			const searches = repo.exists(".ignore")
				? repo
						.read(".ignore")
						.split("\n")
						.map((line) => line.trim().replace(/^\//, ""))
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
			return problems;
		},
	},
];
