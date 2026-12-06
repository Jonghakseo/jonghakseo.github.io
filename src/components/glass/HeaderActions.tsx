import { useEffect, useState } from "react";
import { Button } from "glisse";
import { MoonIcon, SearchIcon, SunIcon } from "./icons";

const isDark = () => document.documentElement.classList.contains("dark");

/** Search and theme: two round buttons of glass that float beside the header's tab bar. */
export default function HeaderActions() {
	const [dark, setDark] = useState(false);

	useEffect(() => {
		const sync = () => setDark(isDark());
		sync();
		const observer = new MutationObserver(sync);
		observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
		return () => observer.disconnect();
	}, []);

	return (
		<div className="header-actions flex items-center gap-2">
			<Button
				size="lg"
				icon={<SearchIcon />}
				aria-label="Search (press /)"
				onClick={(event) => {
					event.stopPropagation();
					document.dispatchEvent(new CustomEvent("open-search"));
				}}
			/>
			<Button
				size="lg"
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
	);
}
