// Before the kit: no glass where WebGL would run on the CPU.
import "./gpu";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { GlassButton } from "@/liquid-glass/glass-button";
import { GlassLens } from "@/liquid-glass/glass-lens";
import { MoonIcon, SearchIcon, SunIcon } from "./icons";
import logoSvg from "@/assets/logo.svg?raw";
import { localize, type Lang } from "@/utils/i18n";

/** The site's mark, inline so its parts can move (see src/styles/logo.css). */
const logo = logoSvg.replace(
	"<svg ",
	'<svg class="logo" width="28" height="28" aria-hidden="true" focusable="false" ',
);

interface Props {
	lang: Lang;
	links: Array<{ title: string; path: string }>;
	/** The page the header was rendered for. */
	path: string;
}

/** "Blog" stays lit on a post, "Home" only on the home page. */
const section = (links: Props["links"], path: string, home: string) =>
	links.find((link) => (link.path === home ? path === home : path.startsWith(link.path)))?.path ??
	null;

const isDark = () => document.documentElement.classList.contains("dark");

/** A click that asks for a new tab or window: the browser's alone to answer. */
const opensElsewhere = (
	event: { button: number } & Pick<MouseEvent, "metaKey" | "ctrlKey" | "shiftKey" | "altKey">,
) => event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

/** How long after a click on a tab another one on it is the same click (ms). */
const SAME_CLICK = 400;

/**
 * The header, as iOS 26 lays a bar out: pieces of glass that float apart, not one bar across the
 * page. The logo and the three round buttons are glass buttons; the menu is a tab bar whose selection
 * travels as a lens. The header persists across view transitions, so the page it shows as current
 * is kept in step with the address here.
 */
export default function HeaderBar({ lang, links, path: rendered }: Props) {
	const ko = lang === "ko";
	const otherLang = ko ? "en" : "ko";
	const home = localize("/", lang);
	const menuLabel = ko ? "주 메뉴" : "Main menu";
	const themeLabel = ko
		? { light: "라이트 모드로 전환", dark: "다크 모드로 전환" }
		: { light: "Switch to light mode", dark: "Switch to dark mode" };
	const [path, setPath] = useState(rendered);
	const [dark, setDark] = useState(false);
	// The tab just pressed, until its page is in: the lens leaves at the press, as a tab bar's does,
	// and does not wait for the page to load.
	const [chosen, setChosen] = useState<string | null>(null);
	const current = chosen ?? section(links, path, home);
	/** Whether the press now on the tab bar opens its link elsewhere. */
	const elsewhere = useRef(false);
	/** The tab a click last opened, and when. */
	const opened = useRef({ path: "", at: 0 });

	// A press that moves before it is let go is clicked twice: by the lens, which takes it for a drag
	// and clicks the tab it ends on, and then by the browser, when it ends on the tab it began on.
	// Left alone, the page would be fetched and swapped in twice. The first click opens the tab.
	function open(event: MouseEvent<HTMLAnchorElement>, to: string) {
		if (opensElsewhere(event)) return;
		const lens = !event.nativeEvent.isTrusted;
		// (The lens's click carries no modifier keys: the press it stands for may have.)
		if (lens && elsewhere.current) return event.preventDefault();
		const now = performance.now();
		if (opened.current.path === to && now - opened.current.at < SAME_CLICK)
			return event.preventDefault();
		opened.current = { path: to, at: now };
		setChosen(to);
	}

	useEffect(() => {
		const sync = () => {
			setPath(window.location.pathname);
			setChosen(null);
		};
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
		<div className="flex items-center gap-1 sm:gap-2">
			{/* Each piece condenses about its own middle as the page scrolls (see "header-piece" in src/styles/motion.css). */}
			<div className="header-piece hidden min-[400px]:flex">
				<GlassButton
					asChild
					aria-label={ko ? "서종학 — 홈" : "Jonghak Seo — Home"}
					className="logo-link !px-1.5 sm:!ps-2.5 sm:!pe-4 [&_svg]:!size-7"
				>
					<a href={home} aria-current={path === home ? "page" : undefined} draggable={false}>
						<span className="contents" dangerouslySetInnerHTML={{ __html: logo }} />
						<span className="hidden text-lg font-bold tracking-tight sm:inline">Jonghak Seo</span>
					</a>
				</GlassButton>
			</div>

			<nav aria-label={menuLabel} className="header-piece flex">
				{/* GlassTabs' own markup, with links for options: the lens finds them by their role. */}
				<div
					role="tablist"
					aria-label={menuLabel}
					data-glass-host=""
					className="header-nav relative isolate inline-flex items-center gap-1 rounded-full p-1"
					onPointerDown={(event) => {
						elsewhere.current = opensElsewhere(event);
					}}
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
								onClick={(event) => open(event, link.path)}
								// The ::before takes the press in the track's padding and in half the gap to the
								// next tab: the whole bar is its tabs, with no dead strip around each.
								className={`relative inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-1 text-sm font-semibold whitespace-nowrap outline-none select-none before:absolute before:-inset-x-0.5 before:-inset-y-1 before:content-[''] first-of-type:before:-start-1 last-of-type:before:-end-1 focus-visible:ring-2 focus-visible:ring-[#3291FF] min-[360px]:px-2 min-[440px]:px-3.5 sm:px-4 ${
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

			<div className="ms-auto flex items-center gap-1 sm:gap-2">
				<div className="header-piece flex">
					<GlassButton asChild className="w-10 !px-0" aria-label={ko ? "English" : "한국어"}>
						<a
							href={localize(path, otherLang)}
							hrefLang={otherLang}
							lang={otherLang}
							data-astro-reload=""
							draggable={false}
						>
							<span className="text-sm font-semibold">{ko ? "EN" : "KO"}</span>
						</a>
					</GlassButton>
				</div>
				<div className="header-piece flex">
					<GlassButton
						className="w-10 !px-0"
						icon={<SearchIcon />}
						aria-label={ko ? "검색 (단축키 /)" : "Search (press /)"}
						onClick={(event) => {
							// The search sheet closes on a click outside it: this one must not reach it.
							event.stopPropagation();
							document.dispatchEvent(new CustomEvent("open-search"));
						}}
					/>
				</div>
				<div className="header-piece flex">
					<GlassButton
						className="w-10 !px-0"
						icon={dark ? <SunIcon /> : <MoonIcon />}
						aria-label={dark ? themeLabel.light : themeLabel.dark}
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
		</div>
	);
}
