// Renders the colour fields behind the Liquid Glass (public/wallpaper/*.webp) and the grain that dithers them.
// The fields are computed in floating point and saved losslessly at a modest size: they hold nothing but
// soft gradients, which the browser scales up smoothly. Lossy encoding left blocks and bands in them.
// Run: node scripts/generate-wallpaper.mjs
import sharp from "sharp";

const W = 1200;
const H = 800;
// Blobs are laid out on a 2400×1600 canvas: [x, y, radius, colour, opacity].
const themes = {
	light: {
		bg: "#f4f1ec",
		blobs: [
			[300, 250, 420, "#ff9a8b", 0.75],
			[1500, 200, 460, "#8ec5ff", 0.8],
			[2200, 700, 420, "#c3a6ff", 0.75],
			[700, 1100, 480, "#7ef0c9", 0.6],
			[1700, 1350, 460, "#ffd36e", 0.7],
			[1150, 650, 300, "#ff7eb3", 0.45],
		],
	},
	dark: {
		bg: "#0d1020",
		blobs: [
			[300, 250, 440, "#ff4f7b", 0.55],
			[1500, 200, 480, "#2f6bff", 0.65],
			[2200, 750, 440, "#8a4dff", 0.6],
			[700, 1150, 480, "#00c2a8", 0.45],
			[1750, 1350, 460, "#ff8a3d", 0.4],
			[1150, 650, 320, "#d63cff", 0.35],
		],
	},
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
// Each blob is a disc blurred by a Gaussian of 160px (on the 2400px canvas): its coverage at a distance d
// from the centre is Φ((r - d) / σ). erf after Abramowitz & Stegun 7.1.26.
const erf = (x) => {
	const t = 1 / (1 + 0.3275911 * Math.abs(x));
	const y =
		1 -
		((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
			t *
			Math.exp(-x * x);
	return x >= 0 ? y : -y;
};
const coverage = (d, r, sigma) => 0.5 * (1 + erf((r - d) / (sigma * Math.SQRT2)));

for (const [name, { bg, blobs }] of Object.entries(themes)) {
	const scale = W / 2400;
	const base = rgb(bg);
	const fields = blobs.map(([x, y, r, colour, opacity]) => ({
		x: x * scale,
		y: y * scale,
		r: r * scale,
		sigma: 160 * scale,
		colour: rgb(colour),
		opacity,
	}));
	const out = Buffer.alloc(W * H * 3);
	for (let py = 0; py < H; py++) {
		for (let px = 0; px < W; px++) {
			const c = [...base];
			for (const f of fields) {
				const a = f.opacity * coverage(Math.hypot(px - f.x, py - f.y), f.r, f.sigma);
				for (let k = 0; k < 3; k++) c[k] = c[k] * (1 - a) + f.colour[k] * a;
			}
			const i = (py * W + px) * 3;
			for (let k = 0; k < 3; k++) out[i + k] = Math.round(c[k] * 255);
		}
	}
	await sharp(out, { raw: { width: W, height: H, channels: 3 } })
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
