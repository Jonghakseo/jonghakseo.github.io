// docs/logo-palettes.html: every palette as the logo, the app icon, the header and a browser tab,
// on a dark and a light page.
import { appIcon, HEXAGON_BOX, hexagonMark } from "./draw.mjs";

const use = (id, size, viewBox = "0 0 64 64") =>
	`<svg width="${size}" height="${size}" viewBox="${viewBox}"><use href="#${id}"/></svg>`;

const tile = (key, theme) => `<div class="tile ${theme}">
<div class="big">${use(`${key}-hex`, 124, HEXAGON_BOX)}${use(`${key}-app`, 96)}</div>
<div class="bar">${use(`${key}-hex`, 28, HEXAGON_BOX)}<span>Jonghak Seo</span><i>Home</i><i>About</i><i>Blog</i></div>
<div class="foot"><div class="tab">${use(`${key}-hex`, 16, HEXAGON_BOX)}<b>Blog</b></div>
<div class="sizes">${use(`${key}-hex`, 32, HEXAGON_BOX)}${use(`${key}-hex`, 16, HEXAGON_BOX)}<u></u>${use(`${key}-app`, 32)}${use(`${key}-app`, 16)}</div></div>
</div>`;

export function paletteSheet(palettes, chosen) {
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
				`<section class="card"><h3>${p.name} <code>${key}</code>${key === chosen ? "<em>사용 중</em>" : ""}</h3>` +
				`<p>${p.note}</p><div class="row">${tile(key, "dark")}${tile(key, "light")}</div></section>`,
		)
		.join("\n");

	return `<!doctype html>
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
<p class="lead">scripts/generate-logo.mjs가 만든 파일입니다. 직접 고치지 말고 scripts/logo/palettes.mjs를 고친 뒤 pnpm generate:logo를 실행하세요.<br>각 칸의 왼쪽은 로고(육각형), 오른쪽은 앱 아이콘. 아래는 블로그 배경 위 헤더, 브라우저 탭(16px), 로고 32/16px, 앱 아이콘 32/16px.</p>
<div class="grid">
${cards}
</div>
</main>
</body>
</html>
`;
}
