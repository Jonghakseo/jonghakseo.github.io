/**
 * Springs for what script moves: a mouse's drag on a panel (jelly.ts). One animation frame loop runs
 * every moving body and stops when all of them are at rest.
 */
import { reducedMotion } from "./shared";

export interface Spring {
	value: number;
	target: number;
	velocity: number;
	stiffness: number;
	damping: number;
	/** How close to its target counts as arrived, in the spring's own unit. */
	rest: number;
}

/** A set of springs painted together. */
export interface Body {
	springs: Spring[];
	paint: () => void;
	/** Called once every spring has arrived. */
	settled?: () => void;
}

export const spring = (value: number, rest: number): Spring => ({
	value,
	target: value,
	velocity: 0,
	stiffness: 300,
	damping: 24,
	rest,
});

export const tune = (s: Spring, [stiffness, damping]: readonly [number, number]) => {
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
export function wake(body: Body, instant = false) {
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
