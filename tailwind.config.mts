import type { Config } from "tailwindcss";

// Tailwind 4 is configured in src/styles/global.css and theme.css. This file only customises the
// typography plugin, which still reads its theme from a JS config (global.css loads it: @config).

const underline = (colour: string, offset: number) =>
	`linear-gradient(transparent,transparent ${offset}px,hsl(var(--theme-${colour})) ${offset}px,hsl(var(--theme-${colour})))`;

export default {
	theme: {
		extend: {
			typography: () => ({
				cactus: {
					css: {
						"--tw-prose-body": "hsl(var(--theme-text))",
						"--tw-prose-headings": "hsl(var(--theme-accent-2))",
						"--tw-prose-links": "hsl(var(--theme-text))",
						"--tw-prose-bold": "hsl(var(--theme-text))",
						"--tw-prose-bullets": "hsl(var(--theme-text))",
						"--tw-prose-quotes": "hsl(var(--theme-quote))",
						"--tw-prose-code": "hsl(var(--theme-text))",
						"--tw-prose-hr": "0.5px dashed #666",
						"--tw-prose-th-borders": "#666",
					},
				},
				DEFAULT: {
					css: {
						// The same underline as .cactus-link (src/styles/theme.css)
						a: {
							textDecorationLine: "none",
							backgroundImage: underline("text", 5),
							backgroundPosition: "bottom",
							backgroundRepeat: "repeat-x",
							backgroundSize: "100% 6px",
							"&:hover": {
								backgroundImage: underline("link", 4),
							},
						},
						strong: {
							fontWeight: "700",
						},
						code: {
							border: "1px dotted #666",
							borderRadius: "2px",
						},
						blockquote: {
							borderLeftWidth: "0",
						},
						hr: {
							borderTopStyle: "dashed",
						},
						thead: {
							borderBottomWidth: "none",
						},
						"thead th": {
							fontWeight: "700",
							borderBottom: "1px dashed #666",
						},
						"tbody tr": {
							borderBottomWidth: "none",
						},
						tfoot: {
							borderTop: "1px dashed #666",
						},
						sup: {
							marginInlineStart: "0.125rem",
							a: {
								backgroundImage: "none",
								"&:hover": {
									color: "hsl(var(--theme-link))",
									textDecorationLine: "none",
									backgroundImage: "none",
								},
								"&:before": {
									content: "'['",
								},
								"&:after": {
									content: "']'",
								},
							},
						},
					},
				},
				sm: {
					css: {
						code: {
							fontSize: "0.875rem",
							fontWeight: "400",
						},
						p: {
							fontSize: "0.875rem",
							lineHeight: "1.5rem",
							marginBottom: "0.5rem",
							marginTop: "0.5rem",
						},
					},
				},
			}),
		},
	},
} satisfies Config;
