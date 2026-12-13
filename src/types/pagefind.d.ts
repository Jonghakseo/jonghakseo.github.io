// @pagefind/default-ui does not ship TypeScript declarations.
declare module "@pagefind/default-ui" {
	export class PagefindUI {
		constructor(options: {
			element: string | HTMLElement;
			baseUrl?: string;
			bundlePath?: string;
			showImages?: boolean;
		});
	}
}
