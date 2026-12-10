import { defineConfig } from "oxlint";

// Who may import what. An import that crosses one of these lines stops lint, with the reason.
// pages -> layouts -> components -> utils, data, scripts, site config. The Liquid Glass kit only
// through src/components/glass.

const getCollection = {
	name: "astro:content",
	importNames: ["getCollection"],
	message: "Use getPosts() from @/utils: Astro 5 hands a collection back in no promised order.",
};
const kit = {
	regex: "^@/liquid-glass/|/liquid-glass/",
	message: "Use the Liquid Glass kit through src/components/glass (docs/agents/glass.md).",
};
const upwards = {
	regex: "^@/layouts/|/(layouts|pages)/",
	message: "Components don't import layouts or pages.",
};
const pages = {
	regex: "/pages/",
	message: "Layouts don't import pages: pages import layouts.",
};
const ui = {
	regex: "^@/(components|glass|layouts|liquid-glass)/|/(components|layouts|pages)/",
	message:
		"utils, data, client scripts and the site config sit below the UI: they don't import it.",
};

type Path = { name: string; importNames: string[]; message: string };
type Pattern = { regex: string; message: string };
const restrict = (
	paths: Path[],
	patterns: Pattern[],
): ["error", { paths: Path[]; patterns: Pattern[] }] => ["error", { paths, patterns }];

export default defineConfig({
	plugins: ["typescript", "unicorn", "oxc", "react", "jsx-a11y", "import"],
	categories: {
		correctness: "error",
	},
	env: {
		browser: true,
		node: true,
	},
	rules: {
		"no-unused-vars": ["warn", { varsIgnorePattern: "Props", ignoreRestSiblings: true }],
		"typescript/no-explicit-any": "warn",
		"typescript/ban-ts-comment": "warn",
		"react/react-in-jsx-scope": "off",
		"import/no-cycle": "error",
		"no-restricted-imports": restrict([getCollection], [kit]),
	},
	overrides: [
		{
			files: ["src/layouts/**"],
			rules: { "no-restricted-imports": restrict([getCollection], [kit, pages]) },
		},
		{
			files: ["src/components/**"],
			rules: { "no-restricted-imports": restrict([getCollection], [kit, upwards]) },
		},
		{
			files: ["src/components/glass/**"],
			rules: { "no-restricted-imports": restrict([getCollection], [upwards]) },
		},
		{
			files: ["src/utils/**", "src/data/**", "src/scripts/**", "src/site.config.ts"],
			rules: { "no-restricted-imports": restrict([getCollection], [ui]) },
		},
		{
			// The one place that reads the collection, and sorts it.
			files: ["src/utils/post.ts"],
			rules: { "no-restricted-imports": restrict([], [ui]) },
		},
	],
	ignorePatterns: ["dist", ".astro", "node_modules", "src/components/liquid-glass"],
});
