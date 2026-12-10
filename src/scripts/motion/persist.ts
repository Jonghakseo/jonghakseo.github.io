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
