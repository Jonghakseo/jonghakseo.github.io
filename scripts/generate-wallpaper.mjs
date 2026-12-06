// Prepares the colour fields behind the Liquid Glass (public/wallpaper/*.webp) from supplied artwork, and
// makes the grain that dithers them.
// The fields are saved losslessly at a modest size: they hold nothing but soft gradients, which the
// browser scales up smoothly. Lossy encoding left blocks and bands in them.
// Run: node scripts/generate-wallpaper.mjs <light artwork> <dark artwork>
// The artwork is a raster image, or an SVG that wraps one as a data URI (how design tools export a
// gradient). Without arguments only the grain is made again.
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const W = 1200;
const H = 800;
// Exports leave a transparent pixel or two along an edge. Shave this much off every side.
const EDGE = 4;

async function raster(path) {
	const file = await readFile(path);
	if (!path.endsWith(".svg")) return file;
	const embedded = file.toString("utf8").match(/base64,([^"]+)"/);
	if (!embedded) throw new Error(`${path}: no embedded image found`);
	return Buffer.from(embedded[1], "base64");
}

const [light, dark] = process.argv.slice(2);
if (light && !dark) throw new Error("Give both the light and the dark artwork.");
for (const [name, path] of Object.entries({ light, dark })) {
	if (!path) continue;
	const image = sharp(await raster(path), { limitInputPixels: false });
	const { width, height } = await image.metadata();
	await image
		.extract({ left: EDGE, top: EDGE, width: width - 2 * EDGE, height: height - 2 * EDGE })
		.resize(W, H, { fit: "cover" })
		.removeAlpha()
		.webp({ lossless: true, effort: 6 })
		.toFile(`public/wallpaper/${name}.webp`);
}

// A small tile of grain laid over the scaled-up fields: it breaks up the steps scaling leaves, and gives
// the page a fine, paper-like finish under the glass.
const T = 128;
const grain = Buffer.alloc(T * T * 4);
for (let i = 0; i < T * T; i++) {
	const v = Math.random() < 0.5 ? 0 : 255;
	grain.set([v, v, v, Math.round(Math.random() * 7)], i * 4);
}
await sharp(grain, { raw: { width: T, height: T, channels: 4 } })
	.png({ compressionLevel: 9 })
	.toFile("public/wallpaper/grain.png");
