// Panels that answer a press like gel (Panel's `interactive`).
//
// A press and its release are CSS (see src/styles/jelly.css): the script only says when, and how
// far this piece of glass gives for its size. So a tap, which is all a finger does to a card before
// the page takes the gesture for a scroll, runs on the compositor, at the screen's own rate where
// script is held to 60 frames a second. The springs below take over only when a mouse drags the
// glass, to stretch it after the pointer.

import { light } from "./light";
import { reducedMotion, round } from "./shared";
import { type Body, type Spring, spring, tune, wake } from "./springs";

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
