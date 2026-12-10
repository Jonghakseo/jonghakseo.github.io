// Writes the site mark everywhere it is used, from scripts/logo/ (palettes.mjs: the colours and the one
// in use; draw.mjs: the drawing; sheet.mjs: the palette sheet): public/icon.svg (and its copy
// src/assets/logo.svg, which the header inlines), favicon.ico, apple-touch-icon.png, 192x192.png,
// 512x512.png, lost.svg (the 404 page), the theme colour in public/manifest.webmanifest, and
// docs/logo-palettes.html.
//
//   pnpm generate:logo          write them
//   pnpm generate:logo --check  whether the text files are what the script writes (pnpm verify). The
//                               images are left out: rasterising differs a little between platforms.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { appIcon, HEXAGON_BOX, hexagonMark, ROUNDED_BOX, svg } from "./logo/draw.mjs";
import { CHOSEN, palettes } from "./logo/palettes.mjs";
import { paletteSheet } from "./logo/sheet.mjs";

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

const chosen = palettes[CHOSEN];
const logo = svg(HEXAGON_BOX, hexagonMark(chosen, "logo"));

// The colour a browser gives its own bars around the installed site: the floor of the room.
const manifestPath = "public/manifest.webmanifest";
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
manifest.theme_color = chosen.floor[0];

const texts = {
	"public/icon.svg": logo,
	// The header draws the same mark inline, so its parts can move (see src/styles/logo.css).
	"src/assets/logo.svg": logo,
	// The 404 page shows the creature fallen over.
	"public/lost.svg": svg(HEXAGON_BOX, hexagonMark(chosen, "lost", true)),
	[manifestPath]: `${JSON.stringify(manifest, null, "\t")}\n`,
	"docs/logo-palettes.html": paletteSheet(palettes, CHOSEN),
};

if (process.argv.includes("--check")) {
	const stale = [];
	for (const [path, text] of Object.entries(texts)) {
		if ((await readFile(path, "utf8")) !== text) stale.push(path);
	}
	if (stale.length) {
		console.error(
			`Not what scripts/generate-logo.mjs writes: ${stale.join(", ")}. Run pnpm generate:logo.`,
		);
		process.exitCode = 1;
	}
} else {
	for (const [path, text] of Object.entries(texts)) await writeFile(path, text);
	const appRounded = svg(ROUNDED_BOX, appIcon(chosen, "app"));
	const appSquare = svg("0 0 64 64", appIcon(chosen, "app", false));
	await writeFile(
		"public/favicon.ico",
		ico(
			await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(logo, size) }))),
		),
	);
	await writeFile("public/apple-touch-icon.png", await png(appSquare, 180));
	await writeFile("public/192x192.png", await png(appRounded, 192));
	await writeFile("public/512x512.png", await png(appRounded, 512));
	console.log(
		`Logo written with the "${CHOSEN}" palette (${Object.keys(palettes).length} palettes on the sheet).`,
	);
}
