import { Glass } from "glisse";
import type { CSSProperties, ReactNode } from "react";

interface Props {
	children?: ReactNode;
	className?: string;
	/** Glass takes its shape from its border radius. */
	radius?: number | string;
	variant?: "regular" | "clear";
	/** Lights up and flexes under a press, for surfaces the reader clicks. */
	interactive?: boolean;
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
	tint,
	style,
}: Props) {
	return (
		<Glass
			variant={variant}
			interactive={interactive}
			className={className}
			style={{ ...style, borderRadius: radius }}
			{...(tint ? { tint } : {})}
		>
			{children}
		</Glass>
	);
}
