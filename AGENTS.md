# AGENTS.md

## 프로젝트 한눈에 보기

- 정적 블로그 프로젝트(Astro 5 기반)이며, `astro-theme-cactus` 템플릿을 커스터마이징해 사용.
- 배포 도메인: `https://jonghakseo.github.io/` (`astro.config.ts`)
- 핵심 스택: Astro 5 + TypeScript + Tailwind CSS 4 + MD/MDX + Content Collections + Pagefind 검색 + React 19([Liquid Glass UI](https://liquidglass.onemorethink.dev/docs)).

## 루트 구조

- `src/`: 애플리케이션 소스(페이지/레이아웃/컴포넌트/콘텐츠/유틸)
- `public/`: 정적 자산(파비콘, 폰트, manifest, robots 등)
- `.github/workflows/`: 배포/자동화 워크플로
- 설정 파일: `astro.config.ts`, `tsconfig.json`. Tailwind 4는 `src/styles/global.css`에서 설정하고(`@theme`, `@custom-variant dark`), `tailwind.config.mts`에는 typography 플러그인 설정만 남아 있다.
- 패키지: `package.json` (패키지 매니저 `pnpm@9.15.9`)

## src 상세 구조

- `src/pages/`: 라우트 엔트리
  - `index.astro`, `about.astro`, `404.astro`
  - `posts/[...page].astro`: 포스트 목록 페이지네이션
  - `posts/[slug].astro`: 포스트 상세
  - `tags/index.astro`, `tags/[tag]/[...page].astro`: 태그 목록/페이지네이션
  - `og-image/[slug].png.ts`: Satori 기반 OG 이미지 생성
  - `rss.xml.ts`: RSS 생성
- `src/layouts/`: 공통 레이아웃 (`Base.astro`, `BlogPost.astro`)
- `src/components/`: UI 컴포넌트
  - 공통: `BaseHead`, `Header`, `Footer`, `ThemeToggle`, `Search`, `Paginator` 등
  - 블로그 전용: `components/blog/*` (Hero, TOC, PostPreview)
  - Liquid Glass: 유리는 [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs)가 WebGL2로 그린다.
    - `components/liquid-glass/*`: 키트 원본(v3.2, [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) `476bd84`의 `button`·`tabs` 항목에서 쓰는 파일만). **고치지 않는다.** 모양이 셰이더 상수에 달려 있어 그대로 복사해 쓰는 것이 키트의 규칙이고, 그래서 lint·format·타입 검사에서 빠져 있다. 올릴 때는 같은 파일을 새 버전으로 덮어쓰고 `@ui-sdk/core`·`@ui-sdk/react`를 키트가 지정한 버전에 맞춘다. 바꾸고 싶은 것은 props와 class로만 바꾼다.
    - `components/glass/*`: 키트를 쓰는 React 아일랜드. `HeaderBar`(로고와 원형 버튼 둘은 `GlassButton`, 메뉴는 `GlassLens`를 얹은 탭바), `ToTopButton`. 헤더는 한 줄 바가 아니라 떠 있는 유리 조각들이다.
    - 탭바의 탭은 실제 링크다. 누르는 즉시 선택이 바뀌어 렌즈가 떠나고(페이지 로딩을 기다리지 않음), 페이지가 들어오면 주소에 맞춘다. 누른 채 4px 넘게 움직인 클릭은 렌즈가 드래그로 보고 탭을 한 번 더 클릭하므로, `HeaderBar`의 `open()`이 같은 탭의 두 번째 클릭을 막는다(막지 않으면 페이지를 두 번 불러온다). 탭의 `::before`가 트랙의 여백과 탭 사이 틈까지 클릭을 받는다.
    - 헤더 축소(`data-condensed`)는 헤더 전체가 아니라 조각(`.header-piece`)마다 제 가운데를 기준으로 줄인다. 헤더 전체를 줄이면 양 끝 버튼이 30px쯤 안쪽으로 미끄러져, 스크롤 직후의 클릭이 빗나간다.
    - 페이지 전환 때 헤더는 `view-transition-name`으로 페이지의 교차 페이드에서 빠져 살아 있는 채로 보인다.
    - `components/Panel.astro`: 글 본문·카드·댓글 같은 내용용 패널. 키트는 유리를 컨트롤에만 쓰고 패널은 평범한 요소로 두라고 하므로, 키트의 `GlassCard`와 같은 모양을 CSS로 그린다(`global.css`의 "Panels"). hydrate가 필요 없다. `interactive`(눌림)와 `glow`(포인터 하이라이트)는 `src/scripts/liquid-motion.ts`가 처리한다.
    - 비용: 뒤가 비치는(clear) 유리는 페이지가 스크롤되는 프레임마다 자기 아래의 DOM을 다시 그린다. 그래서 스크롤 중에도 화면에 남는 clear 유리는 헤더의 셋뿐이고, 맨 위로 버튼은 `material="tinted"`, 패널은 CSS다. clear 유리를 더 놓기 전에 느린 기기 기준(CPU 6배 감속)으로 스크롤 프레임 시간을 잰다.
    - 유리가 그려지기 전(첫 화면, WebGL2가 없는 브라우저)에는 키트의 CSS 대체 모양이 보인다. 그 배경을 덮어쓸 때 `!important`를 쓰지 않는다: 레이어 안의 `!important`가 키트의 `[data-glass-ready]` 규칙을 이겨, 그려진 유리 뒤에 배경이 남는다.
    - 배경은 `public/wallpaper/*.webp`(`.wallpaper`, fixed). 키트가 뒤 화면을 그릴 때 fixed·sticky 요소를 맨 나중에, 즉 맨 위에 그리기 때문에 배경을 그대로 두면 유리에 글 대신 배경만 비친다. 그래서 배경은 `data-glass-skip`으로 그 그림에서 빼고, `body`가 배경의 윗부분을 가로 그라데이션(`--wallpaper-strip`, `src/styles/wallpaper-strip.css`)으로 들고 있다. 화면에서는 배경에 가려 보이지 않고 유리 안에서만 배경 노릇을 한다. 배경 아트워크를 바꾸면 `node scripts/generate-wallpaper.mjs`를 다시 돌려 이 파일도 갱신한다. 헤더가 떠 있는 높이의 띠만 담고 있으므로, 화면 아래쪽에 clear 유리를 놓으려면 이 방식부터 넓혀야 한다. 새 fixed·sticky 요소를 본문 뒤에 깔 때도 같은 문제가 생긴다.
- `src/content/`: 콘텐츠 컬렉션
  - `config.ts`: `post` 컬렉션 스키마(zod)
  - `post/`: 실제 게시글(md)
  - `post-legacy/`: 이전 글/샘플성 콘텐츠(어디에도 표시하지 않음)
- `src/utils/`: 날짜/포스트 정렬/TOC 생성/reading-time remark 플러그인. 글 목록은 `getCollection("post")` 대신 `getPosts()`로 가져온다: Astro 5는 컬렉션 순서를 보장하지 않아, 같은 날짜의 글이나 같은 개수의 태그 순서가 빌드마다 달라질 수 있다.
- `src/scripts/liquid-motion.ts`: 유리 곁에 있는 것들의 모션(패널의 젤리 프레스와 포인터 하이라이트, 헤더 축소, 카드↔글 머리 morph). 유리 자체(버튼의 부풀기·눌림·끌림, 탭바 렌즈)는 키트의 스프링이 움직인다. `Base.astro`에서 한 번 로드되고, 모양은 `src/styles/global.css`의 "Motion" 아래에 있다. 눌림과 놓을 때의 출렁임, 헤더 축소는 CSS 전환·애니메이션이라 컴포지터에서 돌고, 스크립트는 시점과 크기별 변형량(`--jelly-*`)만 정한다. 스크립트 스프링은 마우스 드래그로 패널을 늘일 때만 돈다. `scale`·`translate`·`opacity`만 움직이고 `prefers-reduced-motion`에서는 멈춘다.
- `src/site.config.ts`: 사이트 메타(author/title/description/menu/date 포맷)
- 페이지에 딸린 `<script>`는 한 방문 동안 한 번만 실행된다(ClientRouter). 페이지마다 다시 해야 하는 설정(예: `BlogPost.astro`의 맨 위로 버튼 관찰)은 실행 시점에 한 번 하고 `astro:page-load`에서 다시 한다. `is:inline` 스크립트는 반대로 페이지마다 다시 실행되므로 리스너를 한 번만 달도록 막는다(`ThemeProvider.astro`).
- 페이지 교체(ClientRouter)에서 조심할 것 둘:
  - 들어오는 문서의 `<html>`에는 테마 클래스가 없다(서버는 테마를 모른다). `ThemeProvider.astro`가 `astro:before-swap`에서 들어올 문서에 미리 `dark`를 넣는다. 교체 뒤에 넣으면 새 페이지가 잠깐 라이트로 스타일되어, 다크 모드에서 색 전환이 있는 요소(카드, 링크, 칩)가 흰색에서 어두워지며 번쩍인다. `<html>`에 상태를 더 둘 때도 같은 방법을 쓴다.
  - `transition:persist`인 요소(헤더, 배경)는 옛 페이지에서 떼어 새 페이지에 다시 붙는다. 다시 붙은 요소에서는 끝난 CSS 애니메이션이 처음부터 다시 돈다. `liquid-motion.ts`("What is kept from page to page")가 교체 전에 끝나 있던 애니메이션을 교체 뒤에 다시 끝낸다.

## 콘텐츠/스키마 규칙

- 컬렉션: `post` 단일 컬렉션 중심.
- 주요 frontmatter: `title`, `description`, `publishDate`, `updatedDate?`, `tags[]`, `coverImage?`, `ogImage?`.
- 태그는 소문자 + 중복 제거 transform 적용(`src/content/config.ts`).

## 빌드/개발 커맨드

- `pnpm dev`: 로컬 개발 서버
- `pnpm lint`: Oxlint 검사(`.oxlintrc.json`)
- `pnpm check`: Astro 및 TypeScript 타입 검사
- `pnpm test`: 임시 글로 언어·게시일·수정일 메타를 렌더링해 검사하고 임시 글과 서버를 정리
- `pnpm build`: 프로덕션 빌드
- `pnpm postbuild`: Pagefind 인덱싱(`dist` 대상)
- `pnpm preview`: 빌드 결과 미리보기
- `pnpm format`: Oxfmt 포맷(`.oxfmtrc.json`, `src/content`는 제외). `pnpm format:check`는 검사만 하며 CI에서 실행

## CSS를 고칠 때 (Tailwind 4)

- Tailwind 4는 실제 cascade layer를 쓴다. `@layer components` 안의 규칙은 선택자가 아무리 구체적이어도 유틸리티 클래스에 진다. 유틸리티를 이겨야 하는 규칙(`#post-content pre`, `.post-card:hover .post-card-link` 등)은 레이어 밖에 쓴다.
- `backdrop-filter`는 접두사 없이 한 번만 쓴다. `-webkit-backdrop-filter`를 같이 쓰면 빌드에서 접두사 없는 쪽이 지워져 Chrome에서 흐림이 사라진다.
- Astro 컴포넌트의 `<style>`에서 `@apply`를 쓰려면 맨 위에 `@reference "../styles/global.css";`가 있어야 한다.

## 동작 포인트(변경 시 자주 보는 곳)

- 사이트 메타/메뉴: `src/site.config.ts`
- 도메인/마크다운 플러그인: `astro.config.ts`
- 포스트 스키마: `src/content/config.ts`
- SEO Head: `src/components/BaseHead.astro`
- 포스트 리스트/정렬 로직: `src/utils/post.ts`
- 로고·파비콘·앱 아이콘: `scripts/generate-logo.mjs`가 `public/icon.svg`(헤더가 인라인으로 쓰는 사본 `src/assets/logo.svg` 포함. 헤더 로고의 움직임은 `global.css`의 "Logo" 블록), `favicon.ico`, `apple-touch-icon.png`, `192x192.png`, `512x512.png`, 404 페이지 그림 `lost.svg`를 만들고 `manifest.webmanifest`의 `theme_color`를 맞춘다. 색은 스크립트의 `CHOSEN`으로 고르고, 후보 색 배합 전체는 `docs/logo-palettes.html`에서 본다(같은 스크립트가 생성).

## 참고

- README에 설치·글 작성·번역·배포 방법을 정리해 두었음. 실제 동작은 소스와 설정 파일을 함께 확인할 것.
