# Liquid Glass

유리는 [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs)가 WebGL2로 그린다. 키트 원본과 API 요약은 `src/components/liquid-glass/README.md`.

## 유리가 있는 곳

- 헤더(`src/components/glass/HeaderBar.tsx`): 한 줄 바가 아니라 떠 있는 유리 조각들이다. 로고와 원형 버튼 둘은 `GlassButton`, 메뉴는 `GlassLens`를 얹은 탭바.
- 맨 위로 버튼(`src/components/glass/ToTopButton.tsx`): `material="tinted"`.
- 패널(`src/components/Panel.astro`): 글 본문·카드·댓글. 키트는 유리를 컨트롤에만 쓰고 패널은 평범한 요소로 두라고 하므로, 키트의 `GlassCard`와 같은 모양을 CSS로 그린다(`src/styles/surfaces.css`의 "Panels"). hydrate가 필요 없다. `interactive`(눌림)와 `glow`(포인터 하이라이트)는 `src/scripts/motion/`이 처리한다.

## 헤더

- 탭바의 탭은 실제 링크다. 누르는 즉시 선택이 바뀌어 렌즈가 떠나고(페이지 로딩을 기다리지 않음), 페이지가 들어오면 주소에 맞춘다.
- 누른 채 4px 넘게 움직인 클릭은 렌즈가 드래그로 보고 탭을 한 번 더 클릭한다. `HeaderBar`의 `open()`이 같은 탭의 두 번째 클릭을 막는다(막지 않으면 페이지를 두 번 불러온다).
- 탭의 `::before`가 트랙의 여백과 탭 사이 틈까지 클릭을 받는다.
- 헤더 축소(`data-condensed`)는 헤더 전체가 아니라 조각(`.header-piece`)마다 제 가운데를 기준으로 줄인다. 헤더 전체를 줄이면 양 끝 버튼이 30px쯤 안쪽으로 미끄러져, 스크롤 직후의 클릭이 빗나간다.
- 페이지 전환 때 헤더는 `view-transition-name`으로 페이지의 교차 페이드에서 빠져, 살아 있는 채로 보인다.

## 비용

뒤가 비치는(clear) 유리는 페이지가 스크롤되는 프레임마다 자기 아래의 DOM을 다시 그린다. 그래서 스크롤 중에도 화면에 남는 clear 유리는 헤더의 셋뿐이고, 맨 위로 버튼은 `material="tinted"`, 패널은 CSS다. clear 유리를 더 놓기 전에 느린 기기 기준(CPU 6배 감속)으로 스크롤 프레임 시간을 잰다.

## 대체 모양

유리가 그려지기 전(첫 화면, WebGL2가 없는 브라우저)에는 키트의 CSS 대체 모양이 보인다. WebGL이 GPU 없이 CPU로 도는 브라우저(SwiftShader 등, PageSpeed Insights의 서버가 그렇다)도 WebGL2가 없는 것으로 친다(`src/components/glass/gpu.ts`). 그런 곳에서 유리를 그리면 첫 프레임에만 메인 스레드가 몇 초 멈춘다. 다크 모드의 대체 모양은 `src/styles/surfaces.css`가 덮어쓴다. 이때 `!important`를 쓰지 않는다(`docs/agents/css.md`).

## 배경

- 배경은 `public/wallpaper/*.webp`(`.wallpaper`, fixed)다. 둘 다 lazy라 페이지와 함께 오는 것은 지금 테마의 그림뿐이다(`src/components/BaseHead.astro`의 스크립트가 미리 받음). 다른 테마의 그림은 로드가 끝나고 한가할 때 받는다(`src/scripts/wallpaper.ts`). 함께 받으면 느린 회선에서 CSS·글꼴과 대역폭을 나눠 첫 화면과 글꼴이 늦어진다. 키트는 뒤 화면을 그릴 때 fixed·sticky 요소를 맨 나중에, 즉 맨 위에 그린다. 배경을 그대로 두면 유리에 글 대신 배경만 비친다.
- 그래서 배경은 `data-glass-skip`으로 그 그림에서 빼고, `body`가 배경의 윗부분을 가로 그라데이션(`--wallpaper-strip`, `src/styles/wallpaper-strip.css`)으로 들고 있다. 화면에서는 배경에 가려 보이지 않고, 유리 안에서만 배경 노릇을 한다.
- 배경 아트워크를 바꾸면 `pnpm generate:wallpaper`로 이 파일도 다시 만든다(어긋나면 `pnpm verify`의 generated 단계가 잡는다).
- 띠는 헤더가 떠 있는 높이만 담는다. 화면 아래쪽에 clear 유리를 놓으려면 이 방식부터 넓혀야 한다. 새 fixed·sticky 요소를 본문 뒤에 깔 때도 같은 문제가 생긴다.

## 모션

- 유리 자체(버튼의 부풀기·눌림·끌림, 탭바 렌즈)는 키트의 스프링이 움직인다.
- 유리 곁의 것들(패널의 젤리 프레스와 포인터 하이라이트, 헤더 축소, 카드↔글 머리 morph)은 `src/scripts/motion/`(`src/layouts/Base.astro`에서 한 번 로드)과 `src/styles/jelly.css`, `src/styles/motion.css`가 맡는다.
- 눌림과 놓을 때의 출렁임, 헤더 축소는 CSS 전환·애니메이션이라 컴포지터에서 돈다. 스크립트는 시점과 크기별 변형량(`--jelly-*`)만 정한다. 스크립트 스프링(`src/scripts/motion/springs.ts`)은 마우스 드래그로 패널을 늘일 때만 돈다.
- `scale`·`translate`·`opacity`만 움직이고, `prefers-reduced-motion`에서는 멈춘다.
- 헤더 로고의 움직임은 `src/styles/logo.css`. 로고 SVG는 `pnpm generate:logo`가 만든다(`scripts/logo/`).
