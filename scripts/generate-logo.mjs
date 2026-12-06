// Draws the site mark: a pi-shaped creature sitting in the corner of a room ("nook" + "pi").
// The room is the hexagon of an isometric cube read from the inside: two walls and a floor, each a slab
// of slightly clear glass with a lit edge, to sit with the site's Liquid Glass.
// Two forms share one palette. The hexagon is the logo and the favicon; the same corner cropped to a
// rounded square, with a larger creature, is the app icon.
// Writes public/icon.svg (and its copy src/assets/logo.svg, which the header inlines), favicon.ico, apple-touch-icon.png, 192x192.png, 512x512.png, lost.svg (the 404 page),
// the theme colour in public/manifest.webmanifest, and docs/logo-palettes.html, a sheet of every palette below.
// Run: node scripts/generate-logo.mjs
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// The palette in use. Change this name and run the script to recolour the mark.
const CHOSEN = "sunset";

// Each wall runs from its first colour (top) to its second (bottom); the floor runs left to right.
const palettes = {
	aurora: {
		name: "오로라",
		note: "블로그 배경의 분홍·보라·청록 그대로.",
		left: ["#ff6a9c", "#d24fe0"],
		right: ["#7b6bff", "#3f86ff"],
		floor: ["#22d3b0", "#16a7d8"],
		body: "#fff",
		eye: "#1b1c2e",
		shadow: 0.22,
	},
	sunset: {
		name: "노을",
		note: "주황에서 분홍, 보라로 넘어가고 바닥은 남색.",
		left: ["#ffb347", "#ff6a5c"],
		right: ["#ff5c8a", "#b84be0"],
		floor: ["#5a3fd6", "#3a2a9e"],
		body: "#fff",
		eye: "#2a1b3d",
		shadow: 0.28,
	},
	dusk: {
		name: "해질녘",
		note: "노을에서 파랑을 빼고 금빛·산호색·자줏빛만. π는 크림색.",
		left: ["#ffd27a", "#ff9a5c"],
		right: ["#ff7a6b", "#e0457b"],
		floor: ["#8a3273", "#56215f"],
		body: "#fff6e8",
		eye: "#3d1a3a",
		shadow: 0.3,
	},
	ocean: {
		name: "바다",
		note: "청록과 파랑, 짙은 남색 바닥.",
		left: ["#5ee7d0", "#1fb6c9"],
		right: ["#4f9bff", "#3b5bdb"],
		floor: ["#2a3a8c", "#1e2a6e"],
		body: "#fff",
		eye: "#142052",
		shadow: 0.3,
	},
	mint: {
		name: "민트",
		note: "다크 테마 강조색인 초록 한 가지의 농담.",
		left: ["#5fe3b4", "#2cc390"],
		right: ["#23a67b", "#178a65"],
		floor: ["#0f6f52", "#0b5a43"],
		body: "#fff",
		eye: "#0b3d2e",
		shadow: 0.3,
	},
	berry: {
		name: "베리",
		note: "라이트 테마 강조색인 빨강 한 가지의 농담.",
		left: ["#ff8a9b", "#ef4a66"],
		right: ["#d12a45", "#a81d35"],
		floor: ["#7d1328", "#5f0e1e"],
		body: "#fff",
		eye: "#4a0c18",
		shadow: 0.3,
	},
	nightlight: {
		name: "밤의 불빛",
		note: "어두운 남색 방에 노란 π.",
		left: ["#3d4296", "#2c3074"],
		right: ["#2a2d68", "#1f2150"],
		floor: ["#4d52b8", "#3c409a"],
		body: "#ffd65c",
		eye: "#2a2350",
		shadow: 0.32,
	},
	pastel: {
		name: "파스텔",
		note: "연한 분홍·연보라·민트에 짙은 π.",
		left: ["#ffd1dc", "#ffb3c7"],
		right: ["#d6ccff", "#b9aaff"],
		floor: ["#c2f5e9", "#9eead9"],
		body: "#23243a",
		eye: "#fff",
		shadow: 0.12,
	},
	ink: {
		name: "먹과 민트",
		note: "방은 짙은 회색, π만 초록.",
		left: ["#4d515d", "#3c3f49"],
		right: ["#30323a", "#26282e"],
		floor: ["#5e6371", "#4c505c"],
		body: "#2cc390",
		eye: "#14161a",
		shadow: 0.3,
	},
	candy: {
		name: "캔디",
		note: "노랑·분홍·하늘색에 짙은 π.",
		left: ["#ffe45c", "#ffc93c"],
		right: ["#ff7ab8", "#ff4f9a"],
		floor: ["#5cc8ff", "#3aa0ff"],
		body: "#23243a",
		eye: "#fff",
		shadow: 0.14,
	},
	white: {
		name: "흰 방",
		note: "벽은 흰색과 회색, 바닥에만 색. 밝은 배경에서는 흐리다.",
		left: ["#ffffff", "#ececf4"],
		right: ["#c9cddd", "#b0b5ca"],
		floor: ["#ff6a9c", "#7b6bff"],
		body: "#1b1c2e",
		eye: "#fff",
		shadow: 0.2,
	},
};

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
function hexagonMark(p, id, tumbled = false) {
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
function appIcon(p, id, rounded = true) {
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

const svg = (viewBox, body) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>\n`;
const HEXAGON_BOX = "4 4 56 56"; // the hexagon without the empty margin of its canvas
const ROUNDED_BOX = "2 2 60 60";

const png = (source, size) =>
	sharp(Buffer.from(source), { density: 72 * Math.ceil(size / 56) * 2 })
		.resize(size, size)
		.png()
		.toBuffer();

/** An .ico holding PNG images, which every current browser reads. */
function ico(images) {
	const header = Buffer.alloc(6 + 16 * images.length);
	header.writeUInt16LE(1, 2);
	header.writeUInt16LE(images.length, 4);
	let offset = header.length;
	images.forEach(({ size, data }, i) => {
		const at = 6 + 16 * i;
		header.writeUInt8(size, at);
		header.writeUInt8(size, at + 1);
		header.writeUInt16LE(1, at + 4);
		header.writeUInt16LE(32, at + 6);
		header.writeUInt32LE(data.length, at + 8);
		header.writeUInt32LE(offset, at + 12);
		offset += data.length;
	});
	return Buffer.concat([header, ...images.map((image) => image.data)]);
}

// ---- The site's files ----
const chosen = palettes[CHOSEN];
const logo = svg(HEXAGON_BOX, hexagonMark(chosen, "logo"));
const appRounded = svg(ROUNDED_BOX, appIcon(chosen, "app"));
const appSquare = svg("0 0 64 64", appIcon(chosen, "app", false));

await writeFile("public/icon.svg", logo);
// The header draws the same mark inline, so its parts can move (see "Logo" in global.css).
await writeFile("src/assets/logo.svg", logo);
await writeFile(
	"public/favicon.ico",
	ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(logo, size) })))),
);
await writeFile("public/apple-touch-icon.png", await png(appSquare, 180));
await writeFile("public/192x192.png", await png(appRounded, 192));
await writeFile("public/512x512.png", await png(appRounded, 512));
// The 404 page shows the creature fallen over.
await writeFile("public/lost.svg", svg(HEXAGON_BOX, hexagonMark(chosen, "lost", true)));

// The colour a browser gives its own bars around the installed site: the floor of the room.
const manifestPath = "public/manifest.webmanifest";
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
manifest.theme_color = chosen.floor[0];
await writeFile(manifestPath, `${JSON.stringify(manifest, null, "\t")}\n`);

// ---- The palette sheet ----
const use = (id, size, viewBox = "0 0 64 64") =>
	`<svg width="${size}" height="${size}" viewBox="${viewBox}"><use href="#${id}"/></svg>`;

const tile = (key, theme) => `<div class="tile ${theme}">
<div class="big">${use(`${key}-hex`, 124, HEXAGON_BOX)}${use(`${key}-app`, 96)}</div>
<div class="bar">${use(`${key}-hex`, 28, HEXAGON_BOX)}<span>Jonghak Seo</span><i>Home</i><i>About</i><i>Blog</i></div>
<div class="foot"><div class="tab">${use(`${key}-hex`, 16, HEXAGON_BOX)}<b>Blog</b></div>
<div class="sizes">${use(`${key}-hex`, 32, HEXAGON_BOX)}${use(`${key}-hex`, 16, HEXAGON_BOX)}<u></u>${use(`${key}-app`, 32)}${use(`${key}-app`, 16)}</div></div>
</div>`;

const entries = Object.entries(palettes);
const symbols = entries
	.map(
		([key, p]) =>
			`<symbol id="${key}-hex" viewBox="0 0 64 64">${hexagonMark(p, `${key}-h`)}</symbol>` +
			`<symbol id="${key}-app" viewBox="0 0 64 64">${appIcon(p, `${key}-a`)}</symbol>`,
	)
	.join("\n");
const cards = entries
	.map(
		([key, p]) =>
			`<section class="card"><h3>${p.name} <code>${key}</code>${key === CHOSEN ? "<em>사용 중</em>" : ""}</h3>` +
			`<p>${p.note}</p><div class="row">${tile(key, "dark")}${tile(key, "light")}</div></section>`,
	)
	.join("\n");

const sheet = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>로고 색 배합</title>
<style>
* { box-sizing: border-box; }
body { margin: 0; padding: 48px 28px 96px; background: #0e0f11; color: #ececee; font-family: -apple-system, "Pretendard", "Apple SD Gothic Neo", sans-serif; }
main { max-width: 1320px; margin: 0 auto; }
h1 { margin: 0 0 8px; font-size: 28px; }
.lead { margin: 0 0 32px; color: #8f929a; font-size: 14px; line-height: 1.6; }
.grid { display: grid; gap: 18px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.card { border: 1px solid #25272c; border-radius: 22px; background: #15171a; padding: 22px; min-width: 0; }
.card h3 { margin: 0; font-size: 16px; display: flex; align-items: center; gap: 8px; }
.card code { font-size: 12px; font-weight: 500; color: #8f929a; }
.card em { font-style: normal; font-size: 12px; color: #2cc390; }
.card p { margin: 6px 0 16px; font-size: 13px; line-height: 1.6; color: #8f929a; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.tile { min-width: 0; border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 16px; }
.dark { background: #1d1f21; color: #f1f1f2; border: 1px solid #2c2e33; }
.light { background: #f6f4f8; color: #131314; }
.big { display: flex; justify-content: center; align-items: center; gap: 22px; padding: 18px 0 10px; }
.bar { display: flex; align-items: center; gap: 9px; border-radius: 999px; padding: 7px 14px; font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; background-size: cover; background-position: center 30%; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.18); }
.dark .bar { background-image: linear-gradient(rgb(20 20 40 / 0.25), rgb(20 20 40 / 0.25)), url("../public/wallpaper/dark.webp"); }
.light .bar { background-image: linear-gradient(rgb(255 255 255 / 0.45), rgb(255 255 255 / 0.45)), url("../public/wallpaper/light.webp"); }
.bar svg, .tab svg { flex: none; }
.bar i { font-style: normal; font-weight: 500; font-size: 12px; opacity: 0.72; margin-left: 6px; }
.foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.tab { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 9px 9px 0 0; font-size: 11.5px; }
.dark .tab { background: #35363a; color: #e8eaed; }
.light .tab { background: #fff; color: #3c4043; box-shadow: 0 0 0 1px #dadce0; }
.sizes { display: flex; align-items: center; gap: 10px; }
.sizes u { width: 1px; height: 22px; background: currentColor; opacity: 0.15; }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute"><defs>
${symbols}
</defs></svg>
<main>
<h1>로고 색 배합</h1>
<p class="lead">scripts/generate-logo.mjs가 만든 파일입니다. 직접 고치지 말고 스크립트의 palettes를 고친 뒤 다시 실행하세요.<br>각 칸의 왼쪽은 로고(육각형), 오른쪽은 앱 아이콘. 아래는 블로그 배경 위 헤더, 브라우저 탭(16px), 로고 32/16px, 앱 아이콘 32/16px.</p>
<div class="grid">
${cards}
</div>
</main>
</body>
</html>
`;
await writeFile("docs/logo-palettes.html", sheet);

console.log(`Logo written with the "${CHOSEN}" palette (${entries.length} palettes on the sheet).`);
