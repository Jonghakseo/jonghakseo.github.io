/** What the user and the device allow the motion to do. */
export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
export const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

/** A number written into a style, short enough to keep the style's text small. */
export const round = (value: number, digits: number) => Number(value.toFixed(digits));
