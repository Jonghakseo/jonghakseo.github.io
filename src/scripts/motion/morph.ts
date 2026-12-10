// A post card becomes its article's heading across a page change, and the heading its card.

import { reducedMotion } from "./shared";

/** The view transition name the card and the article's heading share while one becomes the other (see src/styles/motion.css). */
const MORPH = "post-glass";
/**
 * The article's heading, not its whole glass: an article is many screens tall, and a picture of
 * all of it is too much to take and to move.
 */
const HEADING = "#blog-hero";
let morph: HTMLStyleElement | null = null;

function nameForMorph(selector: string | null) {
	morph?.remove();
	morph = null;
	if (!selector) return;
	morph = document.createElement("style");
	morph.textContent = `${selector} { view-transition-name: ${MORPH}; }`;
	document.head.append(morph);
}

/** The selector of the one post card on the page that links to the path, if there is exactly one. */
function cardTo(pathname: string): string | null {
	const links = [
		...document.querySelectorAll<HTMLAnchorElement>(".post-card a.post-card-link"),
	].filter((link) => link.origin === location.origin && link.pathname === pathname);
	const href = links.length === 1 ? links[0]?.getAttribute("href") : null;
	return href ? `.post-card:has(a.post-card-link[href="${CSS.escape(href)}"])` : null;
}

/** The article's heading, if the page has one in view: one scrolled away has nowhere to come from. */
function headingInView(): string | null {
	const box = document.querySelector(HEADING)?.getBoundingClientRect();
	return box && box.bottom > 0 && box.top < window.innerHeight ? HEADING : null;
}

let leaving = "";

document.addEventListener("astro:before-preparation", (event) => {
	leaving = event.from.pathname;
	if (reducedMotion.matches) return nameForMorph(null);
	// Leaving a post, its heading is what becomes a card; going to one, the card that was pressed.
	nameForMorph(document.querySelector(HEADING) ? headingInView() : cardTo(event.to.pathname));
});

document.addEventListener("astro:before-swap", (event) => {
	const done = () => nameForMorph(null);
	event.viewTransition.finished.then(done, done);
});

document.addEventListener("astro:after-swap", () => {
	if (!morph) return;
	// Only a pair morphs: with nothing to become on this page, the old one fades with the rest.
	nameForMorph(document.querySelector(HEADING) ? HEADING : cardTo(leaving));
});
