const base = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.8,
	strokeLinecap: "round" as const,
	strokeLinejoin: "round" as const,
	"aria-hidden": true,
};

export const SearchIcon = () => (
	<svg {...base}>
		<circle cx="11" cy="11" r="7" />
		<path d="m20 20-4-4" />
	</svg>
);

export const SunIcon = () => (
	<svg {...base}>
		<circle cx="12" cy="12" r="4.5" />
		<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
	</svg>
);

export const MoonIcon = () => (
	<svg {...base}>
		<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
	</svg>
);

export const ArrowUpIcon = () => (
	<svg {...base}>
		<path d="M12 19V5M5 12l7-7 7 7" />
	</svg>
);
