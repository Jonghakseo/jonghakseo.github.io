// The Liquid Glass kit is kept exactly as it was copied (src/components/liquid-glass/README.md): its
// files must match the hashes MANIFEST.json recorded. After an upgrade, `pnpm guard --record-kit`
// records the new files.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";

const DIR = "src/components/liquid-glass/";
const MANIFEST = `${DIR}MANIFEST.json`;
/** The files in the kit's folder that this codebase wrote. */
const OURS = new Set([`${DIR}README.md`, MANIFEST]);

const hash = (repo, file) => createHash("sha256").update(repo.bytes(file)).digest("hex");
const kitFiles = (repo) => repo.files.filter((file) => file.startsWith(DIR) && !OURS.has(file));
const name = (file) => file.slice(DIR.length);

export const kit = [
	{
		id: "kit/pristine",
		doc: `${DIR}README.md`,
		check(repo) {
			if (!repo.exists(MANIFEST)) {
				if (!kitFiles(repo).length) return [];
				return [
					{ file: MANIFEST, message: "missing: record the kit with pnpm guard --record-kit" },
				];
			}
			const { files } = JSON.parse(repo.read(MANIFEST));
			const problems = [];
			for (const file of kitFiles(repo)) {
				if (!(name(file) in files)) {
					problems.push({ file, message: "not in the kit as recorded in MANIFEST.json" });
				} else if (files[name(file)] !== hash(repo, file)) {
					problems.push({
						file,
						message:
							"changed from the kit as copied: change it through props and classes (after an upgrade: pnpm guard --record-kit)",
					});
				}
			}
			for (const file of Object.keys(files)) {
				if (!repo.exists(DIR + file)) problems.push({ file: MANIFEST, message: `${file} is gone` });
			}
			return problems;
		},
	},
];

/** Records the kit's files as they are now, keeping what else MANIFEST.json says (version, source). */
export function recordKit(repo) {
	const manifest = repo.exists(MANIFEST) ? JSON.parse(repo.read(MANIFEST)) : {};
	manifest.files = Object.fromEntries(kitFiles(repo).map((file) => [name(file), hash(repo, file)]));
	writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, "\t")}\n`);
	return Object.keys(manifest.files).length;
}
