import { useEffect, useState } from "react";
import { GlassButton } from "@/liquid-glass/glass-button";
import { GlassLens } from "@/liquid-glass/glass-lens";
import { MoonIcon, SearchIcon, SunIcon } from "./icons";
import logoSvg from "@/assets/logo.svg?raw";

/** The site's mark, inline so its parts can move (see "Logo" in global.css). */
const logo = logoSvg.replace(
	"<svg ",
	'<svg class="logo" width="28" height="28" aria-hidden="true" focusable="false" ',
);

interface Props {
	links: Array<{ title: string; path: string }>;
	/** The page the header was rendered for. */
	path: string;
}

/** "Blog" stays lit on a post, "Home" only on the home page. */
const section = (links: Props["links"], path: string) =>
	links.find((link) => (link.path === "/" ? path === "/" : path.startsWith(link.path)))?.path ??
	null;

const isDark = () => document.documentElement.classList.contains("dark");

/**
 * The header, as iOS 26 lays a bar out: pieces of glass that float apart, not one bar across the
 * page. The logo and the two round buttons are glass buttons; the menu is a tab bar whose selection
 * travels as a lens. The header persists across view transitions, so the page it shows as current
 * is kept in step with the address here.
 */
export default function HeaderBar({ links, path: rendered }: Props) {
	const [path, setPath] = useState(rendered);
	const [dark, setDark] = useState(false);
	const current = section(links, path);

	useEffect(() => {
		const sync = () => setPath(window.location.pathname);
		sync();
		document.addEventListener("astro:after-swap", sync);
		document.addEventListener("astro:page-load", sync);
		return () => {
			document.removeEventListener("astro:after-swap", sync);
			document.removeEventListener("astro:page-load", sync);
		};
	}, []);

	useEffect(() => {
		const sync = () => setDark(isDark());
		sync();
		const observer = new MutationObserver(sync);
		observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
		return () => observer.disconnect();
	}, []);

	return (
		<div className="flex items-center gap-2">
			<GlassButton
				asChild
				aria-label="Jonghak Seo — Home"
				className="logo-link !px-1.5 sm:!ps-2.5 sm:!pe-4 [&_svg]:!size-7"
			>
				<a href="/" aria-current={path === "/" ? "page" : undefined} draggable={false}>
					<span className="contents" dangerouslySetInnerHTML={{ __html: logo }} />
					<span className="hidden text-lg font-bold tracking-tight sm:inline">Jonghak Seo</span>
				</a>
			</GlassButton>

			<nav aria-label="Main menu">
				{/* GlassTabs' own markup, with links for options: the lens finds them by their role. */}
				<div
					role="tablist"
					aria-label="Main menu"
					data-glass-host=""
					className="header-nav relative isolate inline-flex items-center gap-1 rounded-full p-1"
				>
					<GlassLens value={current} />
					{links.map((link) => {
						const selected = link.path === current;
						return (
							<a
								key={link.path}
								role="tab"
								href={link.path}
								aria-selected={selected}
								aria-current={link.path === path ? "page" : undefined}
								draggable={false}
								className={`relative inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-3.5 text-sm font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] sm:px-4 ${
									selected
										? "text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400"
										: "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
								}`}
							>
								{selected && (
									<span
										aria-hidden
										data-glass-highlight=""
										className="absolute inset-0 rounded-full bg-white dark:bg-neutral-700 [[data-glass-moving]_&]:opacity-0"
									/>
								)}
								<span className="relative z-20">{link.title}</span>
							</a>
						);
					})}
				</div>
			</nav>

			<div className="ms-auto flex items-center gap-2">
				<GlassButton
					className="w-10 !px-0"
					icon={<SearchIcon />}
					aria-label="Search (press /)"
					onClick={(event) => {
						// The search sheet closes on a click outside it: this one must not reach it.
						event.stopPropagation();
						document.dispatchEvent(new CustomEvent("open-search"));
					}}
				/>
				<GlassButton
					className="w-10 !px-0"
					icon={dark ? <SunIcon /> : <MoonIcon />}
					aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
					aria-pressed={dark}
					onClick={() => {
						// Handled by ThemeProvider.astro
						document.dispatchEvent(
							new CustomEvent("theme-change", { detail: { theme: isDark() ? "light" : "dark" } }),
						);
					}}
				/>
			</div>
		</div>
	);
}
