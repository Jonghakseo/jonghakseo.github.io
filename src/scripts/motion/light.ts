import { finePointer, round } from "./shared";

/** Panels that light up where the pointer is: their ::after reads --light-x and --light-y (see src/styles/jelly.css). */
const LIT = "[data-jelly], [data-glow]";

export function light(el: HTMLElement, clientX: number, clientY: number) {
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
