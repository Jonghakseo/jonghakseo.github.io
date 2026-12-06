import { Glass } from "glisse";
import type { CSSProperties, ReactNode } from "react";

interface Props {
	children?: ReactNode;
	className?: string;
	/** Glass takes its shape from its border radius. */
	radius?: number | string;
	variant?: "regular" | "clear";
	/**
	 * Answers a press like gel, for surfaces the reader clicks: it grows, stretches after a drag and
	 * wobbles back. The motion is the site's own (src/scripts/liquid-motion.ts), stronger than
	 * glisse's press, and needs no hydration.
	 */
	interactive?: boolean;
	/** Lights up under the pointer. Interactive glass does already. */
	glow?: boolean;
	tint?: string;
	style?: CSSProperties;
}

/** A piece of Liquid Glass that Astro pages can drop content into. */
export default function GlassPanel({
	children,
	className,
	radius = 28,
	variant = "regular",
	interactive = false,
	glow = false,
	tint,
	style,
}: Props) {
	return (
		<Glass
			variant={variant}
			className={className}
			data-jelly={interactive ? "" : undefined}
			data-glow={glow ? "" : undefined}
			style={{ ...style, borderRadius: radius }}
			{...(tint ? { tint } : {})}
		>
			{children}
		</Glass>
	);
}
