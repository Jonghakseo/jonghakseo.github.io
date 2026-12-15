// What the About page lists: roles, selected work, open source. Edit here; src/pages/about.astro lays
// it out.

export const experience: Array<{
	company: string;
	href?: string;
	note?: string;
	roles: Array<{ title: string; period: string; desc: string }>;
}> = [
	{
		company: "Creatrip",
		href: "https://www.creatrip.com/en",
		roles: [
			{
				title: "Engineering Manager",
				period: "2026.01 – 2026.12",
				desc: "Helped engineers take ownership of features across the stack and built AI tools that business teams could use independently.",
			},
			{
				title: "Engineering Team Lead",
				period: "2025.06 – 2025.12",
				desc: "Led hiring and onboarding, introduced AI-assisted code reviews, and prepared the team for a shift to product engineering.",
			},
			{
				title: "Frontend Lead",
				period: "2023.12 – 2025.06",
				desc: "Worked on frontend architecture, team productivity, performance, and developer experience improvements.",
			},
			{
				title: "Frontend Engineer",
				period: "2021.12 – 2023.12",
				desc: "Built and improved user-facing reservation/purchase flows and internal admin experiences.",
			},
		],
	},
	{
		company: "Casemark AI",
		href: "https://www.casemark.ai/",
		note: "Part-time",
		roles: [
			{
				title: "Chrome Extension Consultant",
				period: "2023.05 – 2023.11",
				desc: "Contributed to browser-extension product development and technical direction.",
			},
		],
	},
	{
		company: "Slogup",
		href: "https://slogup.com/",
		roles: [
			{
				title: "Frontend Engineer",
				period: "2019.09 – 2021.12",
				desc: "Developed web products and admin pages, including projects for enterprise clients.",
			},
		],
	},
];

export const selectedWork = [
	{
		title: "Internal AI Workspace",
		badge: "Creatrip",
		desc: "Designed and built an internal AI workspace used across teams, integrating daily tools like Slack, Gmail, Calendar, GA4, Jira, Notion, and more through natural language workflows.",
	},
	{
		title: "AI Code Review Workflow",
		badge: "RAG",
		desc: "Experimented with RAG-based review context and helped evolve team review workflows with AI support.",
	},
	{
		title: "Product & Performance Engineering",
		badge: "Core Web Vitals",
		desc: "Worked on payment reliability and frontend performance improvements, including Core Web Vitals optimization and large-scale state/styling migrations.",
	},
];

export const openSource = [
	{
		title: "chrome-extension-boilerplate-react-vite",
		href: "https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite",
		badge: "★ 4.9k+",
		desc: "Boilerplate for Chrome Extension with React and Vite. Features custom HMR via wss. Maintained over several years.",
	},
	{
		title: "React Code Finder",
		href: "https://chromewebstore.google.com/detail/react-code-finder/bbidpgoneibefablhfcnaennjkfbflmk",
		badge: "650+ users",
		desc: "Chrome extension for finding React components in the browser.",
	},
	{
		title: "DragGPT",
		href: "https://chromewebstore.google.com/detail/akgdgnhlglhelinkmnmiakgccdkghjbh",
		badge: "230+ users · ★ 50",
		desc: "Chrome extension for using ChatGPT API via dragging.",
	},
];
