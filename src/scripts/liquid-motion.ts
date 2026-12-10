/**
 * The motion of what stands beside the site's Liquid Glass: panels that answer a press like gel,
 * light that follows the pointer, a header that condenses as the page scrolls, and a post card that
 * becomes its article's heading. (The glass itself, the header's buttons and its tab bar's lens, is
 * Liquid Glass UI's and moves by its own springs: see src/components/glass/HeaderBar.tsx.)
 *
 * Whatever can be is left to CSS (see global.css), which runs it off this thread: a press and its
 * release, the header's spring. Script drives a spring only for a mouse's drag, on `scale` and
 * `translate`, in one animation frame loop that stops when every spring is at rest.
 * With `prefers-reduced-motion`, panels keep their light and colour changes and stop moving.
 *
 * Loaded once from Base.astro. The listeners are on the document, so they outlive page swaps.
 */

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

// ───────────── Springs ─────────────

interface Spring {
	value: number;
	target: number;
	velocity: number;
	stiffness: number;
	damping: number;
	/** How close to its target counts as arrived, in the spring's own unit. */
	rest: number;
}

/** A set of springs painted together. */
interface Body {
	springs: Spring[];
	paint: () => void;
	/** Called once every spring has arrived. */
	settled?: () => void;
}

const spring = (value: number, rest: number): Spring => ({
	value,
	target: value,
	velocity: 0,
	stiffness: 300,
	damping: 24,
	rest,
});

const tune = (s: Spring, [stiffness, damping]: readonly [number, number]) => {
	s.stiffness = stiffness;
	s.damping = damping;
};

/** The longest step the integration takes at once, in seconds: stiff springs stay stable. */
const STEP = 0.004;
const moving = new Set<Body>();
let frame = 0;
let last = 0;

function advance(s: Spring, dt: number): boolean {
	for (let left = dt; left > 0; left -= STEP) {
		const h = Math.min(STEP, left);
		s.velocity += (-s.stiffness * (s.value - s.target) - s.damping * s.velocity) * h;
		s.value += s.velocity * h;
	}
	if (Math.abs(s.value - s.target) > s.rest || Math.abs(s.velocity) > s.rest * 20) return false;
	s.value = s.target;
	s.velocity = 0;
	return true;
}

function tick(now: number) {
	const dt = Math.min(0.034, Math.max(0, (now - last) / 1000));
	last = now;
	for (const body of moving) {
		let arrived = true;
		for (const s of body.springs) arrived = advance(s, dt) && arrived;
		body.paint();
		if (arrived) {
			moving.delete(body);
			body.settled?.();
		}
	}
	frame = moving.size ? requestAnimationFrame(tick) : 0;
}

/** Starts the body moving towards its springs' targets, or puts it there at once. */
function wake(body: Body, instant = false) {
	if (instant || reducedMotion.matches) {
		for (const s of body.springs) {
			s.value = s.target;
			s.velocity = 0;
		}
		moving.delete(body);
		body.paint();
		body.settled?.();
		return;
	}
	moving.add(body);
	if (!frame) {
		last = performance.now();
		frame = requestAnimationFrame(tick);
	}
}

const round = (value: number, digits: number) => Number(value.toFixed(digits));

// ───────────── Light under the pointer ─────────────

/** Panels that light up where the pointer is: their ::after reads --light-x and --light-y (see global.css). */
const LIT = "[data-jelly], [data-glow]";

function light(el: HTMLElement, clientX: number, clientY: number) {
	const box = el.getBoundingClientRect();
	if (!box.width || !box.height) return;
	el.style.setProperty("--light-x", `${round(((clientX - box.left) / box.width) * 100, 1)}%`);
	el.style.setProperty("--light-y", `${round(((clientY - box.top) / box.height) * 100, 1)}%`);
}

let hover: PointerEvent | null = null;
let hoverFrame = 0;

document.addEventListener(
	"pointermove",
	(event) => {
		if (event.pointerType !== "mouse" || !finePointer.matches) return;
		hover = event;
		// At most one write per frame, however often the pointer reports.
		hoverFrame ||= requestAnimationFrame(() => {
			hoverFrame = 0;
			const el = (hover?.target as Element | null)?.closest?.<HTMLElement>(LIT);
			if (el && hover) light(el, hover.clientX, hover.clientY);
		});
	},
	{ passive: true },
);

// ───────────── Jelly press ─────────────

// A press and its release are CSS (see "Jelly" in global.css): the script only says when, and how
// far this piece of glass gives for its size. So a tap, which is all a finger does to a card before
// the page takes the gesture for a scroll, runs on the compositor, at the screen's own rate where
// script is held to 60 frames a second. The springs below take over only when a mouse drags the
// glass, to stretch it after the pointer.

/** How far glass gives under a press, and how far it wobbles when let go, in px. */
const GROW = { mouse: 10, touch: 14 } as const;
const WOBBLE = 4;
/** How far a drag stretches the glass along its way and pulls it after the pointer, in px, and the drag that starts it. */
const STRETCH = 10;
const PULL = 8;
const DRAG = 4;
/** The springs of a drag, [stiffness, damping]: while held, and once let go. */
const HOLD = [420, 24] as const;
const LET_GO = [260, 13] as const;

interface Jelly {
	body: Body;
	sx: Spring;
	sy: Spring;
	tx: Spring;
	ty: Spring;
}

const jellies = new WeakMap<HTMLElement, Jelly>();

function jellyOf(el: HTMLElement): Jelly {
	let jelly = jellies.get(el);
	if (jelly) return jelly;
	const sx = spring(1, 0.0004);
	const sy = spring(1, 0.0004);
	const tx = spring(0, 0.04);
	const ty = spring(0, 0.04);
	jelly = {
		sx,
		sy,
		tx,
		ty,
		body: {
			springs: [sx, sy, tx, ty],
			paint: () => {
				el.style.scale = `${round(sx.value, 4)} ${round(sy.value, 4)}`;
				el.style.translate = `${round(tx.value, 2)}px ${round(ty.value, 2)}px`;
			},
			settled: () => {
				if (sx.target !== 1 || sy.target !== 1) return;
				el.style.removeProperty("scale");
				el.style.removeProperty("translate");
				el.style.removeProperty("will-change");
				el.style.removeProperty("--jelly-grow");
				delete el.dataset.dragging;
			},
		},
	};
	jellies.set(el, jelly);
	return jelly;
}

function shape(
	jelly: Jelly,
	to: [number, number, number, number],
	feel: readonly [number, number],
) {
	const { sx, sy, tx, ty } = jelly;
	[sx.target, sy.target, tx.target, ty.target] = to;
	for (const s of jelly.body.springs) tune(s, feel);
	wake(jelly.body);
}

/** The glass's scale as it is drawn now, mid-transition or not. */
function scaleNow(el: HTMLElement): [number, number] {
	const [x = "1", y = x] = getComputedStyle(el).scale.split(" ");
	const sx = Number.parseFloat(x);
	const sy = Number.parseFloat(y);
	return [Number.isFinite(sx) ? sx : 1, Number.isFinite(sy) ? sy : 1];
}

/** Presses the glass: CSS grows it by `--jelly-grow`, a share of its longer side. */
function hold(el: HTMLElement, width: number, height: number, grow: number) {
	delete el.dataset.released;
	el.style.setProperty("--jelly-grow", `${round(grow / Math.max(width, height), 4)}`);
	el.dataset.pressed = "";
}

/** Lets the glass go: CSS plays the wobble from the size it has reached, across its two axes. */
function letGo(el: HTMLElement, width: number, height: number) {
	if (!("pressed" in el.dataset)) return;
	if (reducedMotion.matches) {
		delete el.dataset.pressed;
		el.style.removeProperty("--jelly-grow");
		return;
	}
	// Read before the press is taken off: after it, the glass is already on its way back.
	const from = scaleNow(el)[0] - 1;
	delete el.dataset.pressed;
	el.style.setProperty("--jelly-from", `${round(from, 4)}`);
	el.style.setProperty("--jelly-wx", `${round(WOBBLE / width, 4)}`);
	el.style.setProperty("--jelly-wy", `${round(WOBBLE / height, 4)}`);
	el.dataset.released = "";
}

document.addEventListener("animationend", (event) => {
	if (event.animationName !== "jelly-release") return;
	const el = event.target as HTMLElement;
	delete el.dataset.released;
	for (const name of ["--jelly-grow", "--jelly-from", "--jelly-wx", "--jelly-wy"]) {
		el.style.removeProperty(name);
	}
});

interface Press {
	id: number;
	el: HTMLElement;
	x: number;
	y: number;
	width: number;
	height: number;
	mouse: boolean;
	/** Whether the springs have taken the glass over from CSS, to follow a drag. */
	dragging: boolean;
}

let press: Press | null = null;

function follow(event: PointerEvent) {
	if (!press || event.pointerId !== press.id) return;
	const { el, width, height } = press;
	light(el, event.clientX, event.clientY);
	if (!press.mouse || reducedMotion.matches) return;
	const dx = event.clientX - press.x;
	const dy = event.clientY - press.y;
	const length = Math.hypot(dx, dy);
	if (!press.dragging && length < DRAG) return;
	const jelly = jellyOf(el);
	if (!press.dragging) {
		// The springs start from where the CSS press has brought the glass, so nothing jumps.
		press.dragging = true;
		[jelly.sx.value, jelly.sy.value] = scaleNow(el);
		jelly.sx.velocity = jelly.sy.velocity = 0;
		el.dataset.dragging = "";
		el.style.willChange = "scale, translate";
	}
	const grown = 1 + GROW.mouse / Math.max(width, height);
	if (!length) return shape(jelly, [grown, grown, 0, 0], HOLD);
	// A rubber band: the further the drag, the less each pixel of it gives.
	const rubber = 1 - 1 / (1 + length / 160);
	const along = (dx / length) ** 2;
	const across = 1 - along;
	shape(
		jelly,
		[
			grown * (1 + ((along - across / 2) * STRETCH * rubber) / width),
			grown * (1 + ((across - along / 2) * STRETCH * rubber) / height),
			(dx / length) * PULL * rubber,
			(dy / length) * PULL * rubber,
		],
		HOLD,
	);
}

function end(event?: PointerEvent) {
	if (!press || (event && event.pointerId !== press.id)) return;
	const { el, width, height, dragging } = press;
	press = null;
	window.removeEventListener("pointermove", follow);
	window.removeEventListener("pointerup", end);
	window.removeEventListener("pointercancel", end);
	if (!dragging) return letGo(el, width, height);
	// A drag's springs bring the glass back themselves, with the same wobble.
	delete el.dataset.pressed;
	const jelly = jellyOf(el);
	const speed = Math.sqrt(LET_GO[0]);
	jelly.sx.velocity -= (WOBBLE / width) * speed;
	jelly.sy.velocity += (WOBBLE / height) * speed;
	shape(jelly, [1, 1, 0, 0], LET_GO);
}

document.addEventListener(
	"pointerdown",
	(event) => {
		if (press || !event.isPrimary || event.button !== 0) return;
		const el = (event.target as Element | null)?.closest?.<HTMLElement>("[data-jelly]");
		if (!el || !el.offsetWidth || !el.offsetHeight || "dragging" in el.dataset) return;
		const mouse = event.pointerType === "mouse";
		press = {
			id: event.pointerId,
			el,
			x: event.clientX,
			y: event.clientY,
			width: el.offsetWidth,
			height: el.offsetHeight,
			mouse,
			dragging: false,
		};
		light(el, event.clientX, event.clientY);
		hold(el, press.width, press.height, mouse ? GROW.mouse : GROW.touch);
		window.addEventListener("pointermove", follow, { passive: true });
		window.addEventListener("pointerup", end);
		window.addEventListener("pointercancel", end);
	},
	{ passive: true },
);
window.addEventListener("blur", () => end());

/** A key's press shows for this long, in ms: Enter has done its work before the key is up. */
const HELD = 120;

document.addEventListener("keydown", (event) => {
	if (event.repeat || press || event.metaKey || event.ctrlKey || event.altKey) return;
	if (event.key !== "Enter") return;
	const at = (event.target as Element | null)?.closest?.("a[href], button");
	const el = at?.closest<HTMLElement>("[data-jelly]");
	if (!el || !el.offsetWidth || !el.offsetHeight) return;
	if ("pressed" in el.dataset || "dragging" in el.dataset) return;
	const [width, height] = [el.offsetWidth, el.offsetHeight];
	el.style.setProperty("--light-x", "50%");
	el.style.setProperty("--light-y", "50%");
	hold(el, width, height, GROW.mouse);
	setTimeout(() => letGo(el, width, height), HELD);
});

// ───────────── Header: condenses going down the page ─────────────

/** Where the header starts to condense, and how far the page must travel one way to change it, in px. */
const CONDENSE_FROM = 96;
const TRAVEL = 32;

// The script only says whether the header is condensed. The spring itself is a CSS transition on
// `scale` (see global.css), which the compositor runs: no frame of it reaches this thread, and while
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

// ───────────── A post card becomes its article's heading, and back ─────────────

/** The view transition name the card and the article's heading share while one becomes the other (see global.css). */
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
	swapping = true;
	const done = () => {
		nameForMorph(null);
		settleHeader();
	};
	event.viewTransition.finished.then(done, done);
});

document.addEventListener("astro:after-swap", () => {
	if (!morph) return;
	// Only a pair morphs: with nothing to become on this page, the old one fades with the rest.
	nameForMorph(document.querySelector(HEADING) ? HEADING : cardTo(leaving));
});

// ───────────── What is kept from page to page ─────────────

// The header is kept from page to page: the router takes it out of the old page and puts it into
// the new one, and in an element put back a CSS animation that had ended begins again. So on every
// change of page the theme button's icon came in out of its blur once more (the kit's `glass-in`,
// which stays on an icon that has changed once: on a dark page it always has). What had ended
// before the swap is ended again after it.
const KEPT = "[data-astro-transition-persist]";
let ended: { on: Element | null; name: string }[] = [];

function animationsKept(): CSSAnimation[] {
	return [...document.querySelectorAll(KEPT)]
		.flatMap((kept) => kept.getAnimations({ subtree: true }))
		.filter((animation) => animation instanceof CSSAnimation);
}

const targetOf = (animation: CSSAnimation) =>
	animation.effect instanceof KeyframeEffect ? animation.effect.target : null;

document.addEventListener("astro:before-swap", () => {
	ended = animationsKept()
		.filter((animation) => animation.playState === "finished")
		.map((animation) => ({ on: targetOf(animation), name: animation.animationName }));
});

document.addEventListener("astro:after-swap", () => {
	for (const animation of animationsKept()) {
		const on = targetOf(animation);
		if (ended.some((was) => was.on === on && was.name === animation.animationName))
			animation.finish();
	}
	ended = [];
});

// Nothing is exported: the file is loaded for what it sets up. This keeps its names its own.
export {};
