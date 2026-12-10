// Draws the site mark: a pi-shaped creature sitting in the corner of a room ("nook" + "pi").
// The room is the hexagon of an isometric cube read from the inside: two walls and a floor, each a slab
// of slightly clear glass with a lit edge, to sit with the site's Liquid Glass.
// Two forms share one palette. The hexagon is the logo and the favicon; the same corner cropped to a
// rounded square, with a larger creature, is the app icon.

// ---- Geometry, on a 64 unit canvas ----
const R = 27; // centre of the hexagon to a corner
const CX = 32;
const CY = 32;
const DX = R * Math.cos(Math.PI / 6);
const DY = R / 2;
const top = [CX, CY - R];
const upperRight = [CX + DX, CY - DY];
const lowerRight = [CX + DX, CY + DY];
const bottom = [CX, CY + R];
const lowerLeft = [CX - DX, CY + DY];
const upperLeft = [CX - DX, CY - DY];
const centre = [CX, CY];
const PLANES = {
	l: [upperLeft, top, centre, lowerLeft],
	r: [top, upperRight, lowerRight, centre],
	f: [lowerLeft, centre, lowerRight, bottom],
};
// Each plane is drawn smaller than its place and stroked in its own colour: that leaves a gap of
// 2 units between planes and rounds their corners, like slabs of gel.
const INSET = 0.735;
const RIM = 4.2;
// How solid the slabs of the logo are: what is behind the logo shows through a little.
const GLASS = 0.8;
// Width of the lit band along the outline of each slab.
const EDGE = 1;

const n = (v) => String(Math.round(v * 100) / 100);

function mix(a, b, t) {
	const channels = (hex) => {
		const h = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
		return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
	};
	const [x, y] = [channels(a), channels(b)];
	return `#${x
		.map((v, i) =>
			Math.round(v + (y[i] - v) * t)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
}

function outline(points) {
	const cx = points.reduce((sum, p) => sum + p[0], 0) / points.length;
	const cy = points.reduce((sum, p) => sum + p[1], 0) / points.length;
	const d = points
		.map(([x, y]) => `${n(cx + (x - cx) * INSET)} ${n(cy + (y - cy) * INSET)}`)
		.join("L");
	return `M${d}Z`;
}

/** A plane with its rounded rim. `paint` is its fill and stroke, `rim` the width of the stroke. */
const slab = (points, paint, rim = RIM) =>
	`<path d="${outline(points)}" fill="${paint}" stroke="${paint}" stroke-width="${rim}" stroke-linejoin="round"/>`;

const stops = (list) =>
	list
		.map(([at, colour, opacity = 1]) => {
			const alpha = opacity === 1 ? "" : ` stop-opacity="${opacity}"`;
			return `<stop offset="${at}" stop-color="${colour}"${alpha}/>`;
		})
		.join("");

function gradient(id, [from, to], horizontal = false) {
	const end = horizontal ? 'x2="1" y2="0"' : 'x2="0" y2="1"';
	return `<linearGradient id="${id}" x1="0" y1="0" ${end}>${stops([
		[0, from],
		[1, to],
	])}</linearGradient>`;
}

function gradients(id, p) {
	return (
		gradient(`${id}-l`, p.left) + gradient(`${id}-r`, p.right) + gradient(`${id}-f`, p.floor, true)
	);
}

// Light falls from the upper left. One gradient in canvas units lights every edge alike: bright where
// the light arrives, dim across the middle, bright again where it leaves the glass at the lower right.
const edgeLight = (id) =>
	`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="12" y1="4" x2="52" y2="60">${stops(
		[
			[0, "#fff", 0.95],
			[0.42, "#fff", 0.1],
			[0.75, "#fff", 0.18],
			[1, "#fff", 0.6],
		],
	)}</linearGradient>`;

const blur = (id, deviation) =>
	`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${deviation}"/></filter>`;

const mask = (id, body) =>
	`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">${body}</mask>`;

const SHADE = "#120a24"; // shadows

// The creature is drawn in its own 64 unit box, then scaled about (32, 34) and moved to height y.
// Tumbled, it is turned about its middle until it lies on its side.
// It is soft and solid, not glass: its legs take a little of the floor's colour, and the underside of
// its head falls into shade. Needs the blur `${id}-soft`.
function creature(p, id, scale, y, tumbled = false) {
	const pivot = tumbled ? "rotate(-104) translate(-32 -33)" : "translate(-32 -34)";
	const shape =
		'<rect x="6" y="12" width="52" height="24" rx="12"/>' +
		'<path d="M23.5 30L21.5 48.5M40.5 30L42.5 48.5" fill="none" stroke-width="10.5" stroke-linecap="round"/>';
	const body = `url(#${id}-body)`;
	return (
		`<linearGradient id="${id}-body" gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="0" y2="54">${stops(
			[
				[0.5, p.body],
				[1, mix(p.body, p.floor[0], 0.2)],
			],
		)}</linearGradient>` +
		mask(`${id}-inside`, `<g fill="#fff" stroke="#fff">${shape}</g>`) +
		`<g class="logo-creature"><g transform="translate(32 ${n(y)}) scale(${scale}) ${pivot}">` +
		// the shadow it casts on the room behind it
		`<g transform="translate(1.4 2.6)" fill="${SHADE}" stroke="${SHADE}" opacity=".2" filter="url(#${id}-soft)">${shape}</g>` +
		`<g fill="${body}" stroke="${body}">${shape}</g>` +
		`<g mask="url(#${id}-inside)"><ellipse cx="32" cy="38.5" rx="25" ry="4.6" fill="${mix(p.floor[0], "#fff", 0.25)}" opacity=".3" filter="url(#${id}-soft)"/></g>` +
		`<g fill="${p.eye}"><ellipse cx="24.5" cy="24.5" rx="2.9" ry="3.8"/><ellipse cx="39.5" cy="24.5" rx="2.9" ry="3.8"/></g>` +
		// a catch of light in each eye
		'<g fill="#fff" opacity=".92"><circle cx="25.7" cy="22.7" r="1"/><circle cx="40.7" cy="22.7" r="1"/></g>' +
		"</g></g>"
	);
}

function shadow(p, id, scale, y) {
	return `<ellipse class="logo-shadow" cx="32" cy="${n(y + 22 * scale)}" rx="${n(19 * scale)}" ry="${n(5.2 * scale)}" fill="${SHADE}" opacity="${n(p.shadow + 0.08)}" filter="url(#${id}-soft)"/>`;
}

/** The logo: the room as a hexagon of three slabs of glass. `id` keeps ids apart when several marks share a page. */
export function hexagonMark(p, id, tumbled = false) {
	const scale = 0.6;
	const y = 35;
	const planes = Object.values(PLANES);
	const defs =
		gradients(id, p) +
		edgeLight(`${id}-edge`) +
		blur(`${id}-glow`, 1.5) +
		blur(`${id}-soft`, 1.6) +
		// everything inside the slabs
		mask(`${id}-in`, planes.map((points) => slab(points, "#fff")).join("")) +
		// only the band along their outlines
		mask(
			`${id}-band`,
			planes.map((points) => slab(points, "#fff")).join("") +
				planes.map((points) => slab(points, "#000", RIM - 2 * EDGE)).join(""),
		);
	return (
		defs +
		`<g class="logo-room"><g opacity="${GLASS}">${Object.entries(PLANES)
			.map(([key, points]) => slab(points, `url(#${id}-${key})`))
			.join("")}</g>` +
		// soft light pooled inside the glass: under the top edges, and where it leaves at the sides and bottom
		`<g mask="url(#${id}-in)" filter="url(#${id}-glow)" fill="#fff">` +
		'<ellipse cx="20" cy="15" rx="11" ry="3.4" transform="rotate(-30 20 15)" opacity=".5"/>' +
		'<ellipse cx="44" cy="15" rx="11" ry="3" transform="rotate(30 44 15)" opacity=".34"/>' +
		'<ellipse cx="13" cy="40" rx="3" ry="9" opacity=".2"/>' +
		'<ellipse cx="32" cy="56" rx="13" ry="3.2" opacity=".34"/>' +
		'<ellipse cx="51" cy="40" rx="3" ry="9" opacity=".28"/>' +
		"</g>" +
		// the crisp lit edge
		`<rect width="64" height="64" fill="url(#${id}-edge)" mask="url(#${id}-band)"/>` +
		shadow(p, id, scale, y) +
		"</g>" +
		creature(p, id, scale, y, tumbled)
	);
}

/**
 * The app icon: the same corner filling a square, opaque. Rounded for the web, with a lit edge;
 * square and without one where the system cuts the icon to its own shape.
 */
export function appIcon(p, id, rounded = true) {
	const scale = 0.78;
	const y = 33.5;
	const corner = 27; // height of the point where the three planes meet
	const edge = n(corner + 32 * Math.tan(Math.PI / 6));
	const square = 'x="2" y="2" width="60" height="60" rx="17"';
	const room =
		`<path d="M0 0H32V${corner}L0 ${edge}Z" fill="url(#${id}-l)"/>` +
		`<path d="M32 0H64V${edge}L32 ${corner}Z" fill="url(#${id}-r)"/>` +
		`<path d="M0 ${edge}L32 ${corner}L64 ${edge}V64H0Z" fill="url(#${id}-f)"/>` +
		// the seams glow softly where the planes meet
		`<path d="M32 0V${corner}M32 ${corner}L0 ${edge}M32 ${corner}L64 ${edge}" fill="none" stroke="#fff" stroke-opacity=".5" filter="url(#${id}-seam)"/>` +
		// soft light pooled inside the glass. Without its own edge the icon keeps only the light from above:
		// the rest would be cut off wherever the system puts its corners.
		`<g filter="url(#${id}-glow)" fill="#fff"><ellipse cx="18" cy="5" rx="24" ry="6" opacity=".55"/>` +
		(rounded
			? '<ellipse cx="3" cy="24" rx="4" ry="16" opacity=".3"/><ellipse cx="36" cy="63" rx="26" ry="4.5" opacity=".42"/><ellipse cx="62" cy="40" rx="3.5" ry="16" opacity=".3"/>'
			: "") +
		"</g>" +
		shadow(p, id, scale, y);
	const defs =
		gradients(id, p) + blur(`${id}-glow`, 2.4) + blur(`${id}-soft`, 1.6) + blur(`${id}-seam`, 0.5);
	if (!rounded) return defs + room + creature(p, id, scale, y);
	return (
		defs +
		edgeLight(`${id}-edge`) +
		`<clipPath id="${id}-c"><rect ${square}/></clipPath>` +
		mask(
			`${id}-band`,
			`<rect ${square} fill="#fff"/><rect x="${2 + 1.3}" y="${2 + 1.3}" width="${60 - 2.6}" height="${60 - 2.6}" rx="${17 - 1.3}" fill="#000"/>`,
		) +
		`<g clip-path="url(#${id}-c)">${room}</g>` +
		`<rect width="64" height="64" fill="url(#${id}-edge)" mask="url(#${id}-band)"/>` +
		creature(p, id, scale, y)
	);
}

export const svg = (viewBox, body) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>\n`;
export const HEXAGON_BOX = "4 4 56 56"; // the hexagon without the empty margin of its canvas
export const ROUNDED_BOX = "2 2 60 60";
