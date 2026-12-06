/**
 * The motion of the site's Liquid Glass: glass that answers a press like gel, light that follows
 * the pointer, a header that condenses as the page scrolls, a lens that slides between the header's
 * links, and a post card that becomes its article's heading.
 *
 * Everything here animates `scale`, `translate` or `clip-path` only, so nothing lays the page out
 * again. One animation frame loop drives every spring and stops when they are all at rest; a spring
 * that needs no pointer is left to CSS (see global.css), which runs it off this thread.
 * With `prefers-reduced-motion`, glass keeps its light and colour changes and stops moving.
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

/** Glass that lights up where the pointer is: its ::after reads --lg-x and --lg-y (see global.css). */
const LIT = "[data-jelly], [data-glow]";

function light(el: HTMLElement, clientX: number, clientY: number) {
	const box = el.getBoundingClientRect();
	if (!box.width || !box.height) return;
	el.style.setProperty("--lg-x", `${round(((clientX - box.left) / box.width) * 100, 1)}%`);
	el.style.setProperty("--lg-y", `${round(((clientY - box.top) / box.height) * 100, 1)}%`);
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

/** How glass answers a press: [stiffness, damping] while held and once let go, and how far it gives, in px. */
const MOUSE = { grow: 10, press: [420, 24], release: [260, 13] } as const;
const TOUCH = { grow: 14, press: [480, 24], release: [240, 11] } as const;
/** How far a drag stretches the glass along its way, pulls it after the pointer, and how far it wobbles when let go, in px. */
const STRETCH = 10;
const PULL = 8;
const WOBBLE = 4;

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

interface Press {
	id: number;
	el: HTMLElement;
	x: number;
	y: number;
	width: number;
	height: number;
	feel: typeof MOUSE | typeof TOUCH;
}

let press: Press | null = null;

function follow(event: PointerEvent) {
	if (!press || event.pointerId !== press.id) return;
	const { el, width, height, feel } = press;
	light(el, event.clientX, event.clientY);
	if (reducedMotion.matches) return;
	const grown = 1 + feel.grow / Math.max(width, height);
	const dx = event.clientX - press.x;
	const dy = event.clientY - press.y;
	const length = Math.hypot(dx, dy);
	if (!length) return shape(jellyOf(el), [grown, grown, 0, 0], feel.press);
	// A rubber band: the further the drag, the less each pixel of it gives.
	const rubber = 1 - 1 / (1 + length / 160);
	const along = (dx / length) ** 2;
	const across = 1 - along;
	shape(
		jellyOf(el),
		[
			grown * (1 + ((along - across / 2) * STRETCH * rubber) / width),
			grown * (1 + ((across - along / 2) * STRETCH * rubber) / height),
			(dx / length) * PULL * rubber,
			(dy / length) * PULL * rubber,
		],
		feel.press,
	);
}

/** Lets the glass go: back to its shape, with a wobble across its two axes. */
function release(
	el: HTMLElement,
	width: number,
	height: number,
	feel: typeof MOUSE | typeof TOUCH,
) {
	delete el.dataset.pressed;
	if (reducedMotion.matches) return;
	const jelly = jellyOf(el);
	const speed = Math.sqrt(feel.release[0]);
	jelly.sx.velocity -= (WOBBLE / width) * speed;
	jelly.sy.velocity += (WOBBLE / height) * speed;
	shape(jelly, [1, 1, 0, 0], feel.release);
}

function end(event?: PointerEvent) {
	if (!press || (event && event.pointerId !== press.id)) return;
	const { el, width, height, feel } = press;
	press = null;
	window.removeEventListener("pointermove", follow);
	window.removeEventListener("pointerup", end);
	window.removeEventListener("pointercancel", end);
	release(el, width, height, feel);
}

document.addEventListener(
	"pointerdown",
	(event) => {
		if (press || !event.isPrimary || event.button !== 0) return;
		const el = (event.target as Element | null)?.closest?.<HTMLElement>("[data-jelly]");
		if (!el || !el.offsetWidth || !el.offsetHeight) return;
		press = {
			id: event.pointerId,
			el,
			x: event.clientX,
			y: event.clientY,
			width: el.offsetWidth,
			height: el.offsetHeight,
			feel: event.pointerType === "mouse" ? MOUSE : TOUCH,
		};
		el.dataset.pressed = "";
		if (!reducedMotion.matches) el.style.willChange = "scale, translate";
		window.addEventListener("pointermove", follow, { passive: true });
		window.addEventListener("pointerup", end);
		window.addEventListener("pointercancel", end);
		follow(event);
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
	if (!el || !el.offsetWidth || !el.offsetHeight || "pressed" in el.dataset) return;
	const [width, height] = [el.offsetWidth, el.offsetHeight];
	el.style.setProperty("--lg-x", "50%");
	el.style.setProperty("--lg-y", "50%");
	el.dataset.pressed = "";
	if (!reducedMotion.matches) {
		const grown = 1 + MOUSE.grow / Math.max(width, height);
		shape(jellyOf(el), [grown, grown, 0, 0], MOUSE.press);
	}
	setTimeout(() => release(el, width, height, MOUSE), HELD);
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
/** While one page becomes the next, the header keeps its shape: the old page's picture of it and the live one line up. */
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

// ───────────── Header: the lens that slides to the current link ─────────────

/** How far the lens reaches past the links' row, so its overshoot at either end isn't cut off. */
const REACH = 12;
/** The lens's leading edge runs ahead and its trailing edge follows, so it stretches on its way. */
const LEAD = [560, 32] as const;
const FOLLOW = [230, 24] as const;

let nav: HTMLElement | null = null;
let lens: HTMLElement | null = null;
let navWidth = 0;
const lensLeft = spring(0, 0.05);
const lensRight = spring(0, 0.05);

const lensBody: Body = {
	springs: [lensLeft, lensRight],
	paint: () => {
		if (!nav || !lens) return;
		const left = round(lensLeft.value + REACH, 2);
		const right = round(navWidth - lensRight.value + REACH, 2);
		lens.style.clipPath = `inset(0 ${right}px 0 ${left}px round 999px)`;
	},
};

// The links' row changes width with the window, and as the current link's weight changes.
const sized = new ResizeObserver(() => moveNavLens());

/** Brings the lens to the header's current link. Called by Header.astro once it has marked the link. */
export function moveNavLens(instant = false) {
	const row = document.querySelector<HTMLElement>("#main-header nav");
	if (row !== nav) {
		sized.disconnect();
		nav = row;
		lens = nav?.querySelector<HTMLElement>(".nav-lens") ?? null;
		if (nav) sized.observe(nav);
	}
	if (!nav || !lens) return;
	const active = nav.querySelector<HTMLElement>(".nav-pill[data-active]");
	const shown = lens.dataset.shown === "true";
	lens.dataset.shown = String(!!active);
	nav.dataset.lens = "";
	if (!active) return;
	const left = active.offsetLeft;
	const right = left + active.offsetWidth;
	const width = nav.offsetWidth;
	if (shown && left === lensLeft.target && right === lensRight.target && width === navWidth) return;
	navWidth = width;
	// A move to another link stretches; a nudge within the same one, as the row resizes, doesn't.
	if (Math.abs(left - lensLeft.target) > active.offsetWidth / 2) {
		const forwards = left > lensLeft.target;
		tune(lensLeft, forwards ? FOLLOW : LEAD);
		tune(lensRight, forwards ? LEAD : FOLLOW);
	}
	lensLeft.target = left;
	lensRight.target = right;
	// It fades in where it belongs rather than sliding in from wherever it last was.
	wake(lensBody, instant || !shown);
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
