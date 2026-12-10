// The header condenses going down the page and opens out coming back up (data-condensed).

/** Where the header starts to condense, and how far the page must travel one way to change it, in px. */
const CONDENSE_FROM = 96;
const TRAVEL = 32;

// The script only says whether the header is condensed. The spring itself is a CSS transition on
// `scale` (see src/styles/motion.css), which the compositor runs: no frame of it reaches this thread, and while
// the page just scrolls nothing here runs but the listener's arithmetic.
let condensed = false;

function condense(on: boolean) {
	if (condensed === on) return;
	condensed = on;
	document.getElementById("main-header")?.toggleAttribute("data-condensed", on);
}

let scrolledTo = window.scrollY;
let travelled = 0;
/** While one page becomes the next, the header keeps its shape: the jump to the new page's scroll position is no scrolling. */
let swapping = false;

window.addEventListener(
	"scroll",
	() => {
		const y = window.scrollY;
		const dy = y - scrolledTo;
		scrolledTo = y;
		if (!dy || swapping) return;
		if (dy > 0 !== travelled > 0) travelled = 0;
		travelled += dy;
		condense(y > CONDENSE_FROM && (travelled > TRAVEL || (condensed && travelled > -TRAVEL)));
	},
	{ passive: true },
);

/** Once the next page is in, the header opens out again if that page is at its top. */
function settleHeader() {
	swapping = false;
	scrolledTo = window.scrollY;
	travelled = 0;
	if (scrolledTo <= CONDENSE_FROM) condense(false);
}

document.addEventListener("astro:before-swap", (event) => {
	swapping = true;
	event.viewTransition.finished.then(settleHeader, settleHeader);
});
