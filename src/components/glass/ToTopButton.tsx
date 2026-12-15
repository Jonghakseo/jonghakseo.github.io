// Before the kit: no glass where WebGL would run on the CPU.
import "./gpu";
import { GlassButton } from "@/liquid-glass/glass-button";
import { ArrowUpIcon } from "./icons";

/**
 * Tinted glass, not clear: clear glass pictures the page under it again on every frame of a scroll,
 * and this button is on screen for most of an article.
 */
export default function ToTopButton({ label }: { label: string }) {
	return (
		<GlassButton
			material="tinted"
			className="w-10 bg-white !px-0 text-neutral-900 dark:bg-neutral-800 dark:text-white"
			icon={<ArrowUpIcon />}
			aria-label={label}
			onClick={() => document.documentElement.scrollTo({ top: 0, behavior: "smooth" })}
		/>
	);
}
