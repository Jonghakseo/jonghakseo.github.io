# AGENTS.md

## 프로젝트 한눈에 보기

- 정적 블로그 프로젝트(Astro 4 기반)이며, `astro-theme-cactus` 템플릿을 커스터마이징해 사용.
- 배포 도메인: `https://jonghakseo.github.io/` (`astro.config.ts`)
- 핵심 스택: Astro + TypeScript + TailwindCSS + MD/MDX + Content Collections + Pagefind 검색 + React(glisse Liquid Glass).

## 루트 구조

- `src/`: 애플리케이션 소스(페이지/레이아웃/컴포넌트/콘텐츠/유틸)
- `public/`: 정적 자산(파비콘, 폰트, manifest, robots 등)
- `.github/workflows/`: 배포/자동화 워크플로
- 설정 파일: `astro.config.ts`, `tailwind.config.ts`, `postcss.config.js`, `tsconfig.json`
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
  - Liquid Glass: `components/glass/*` — [glisse](https://github.com/0kzh/glisse) 기반 React 아일랜드(`GlassPanel`, `HeaderNav`, `HeaderActions`, `ToTopButton`). 헤더는 한 줄 바가 아니라 떠 있는 유리 조각들(로고, glisse `TabBar`인 메뉴, 원형 버튼 둘)이고, 그중 탭바만 뒤 페이지를 굴절시킨다(굴절은 조각마다 스크롤 프레임당 필터 패스가 하나씩 들어 나머지는 `data-glisse-refraction="off"`). 큰 패널은 `client:` 없이 정적 렌더, 헤더·카드처럼 작은 유리만 hydrate. `GlassPanel`의 `interactive`(눌림)와 `glow`(포인터 하이라이트)는 glisse가 아니라 `src/scripts/liquid-motion.ts`가 처리한다. 배경은 `public/wallpaper/*.webp`.
- `src/content/`: 콘텐츠 컬렉션
  - `config.ts`: `post` 컬렉션 스키마(zod)
  - `post/`: 실제 게시글(md)
  - `post-legacy/`: 이전 글/샘플성 콘텐츠
- `src/utils/`: 날짜/포스트 정렬/TOC 생성/reading-time remark 플러그인
- `src/scripts/liquid-motion.ts`: 유리의 모션(젤리 프레스, 포인터 하이라이트, 헤더 축소, 카드↔글 머리 morph). `Base.astro`에서 한 번 로드되고, 모양은 `src/styles/global.css`의 "Liquid Glass motion" 블록에 있다. 눌림과 놓을 때의 출렁임, 헤더 축소는 CSS 전환·애니메이션이라 컴포지터에서 돌고, 스크립트는 시점과 크기별 변형량(`--jelly-*`)만 정한다. 스크립트 스프링은 마우스 드래그로 유리를 늘일 때만 돈다. `scale`·`translate`·`opacity`만 움직이고 `prefers-reduced-motion`에서는 멈춘다.
- `src/site.config.ts`: 사이트 메타(author/title/description/menu/date 포맷)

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

## 동작 포인트(변경 시 자주 보는 곳)

- 사이트 메타/메뉴: `src/site.config.ts`
- 도메인/마크다운 플러그인: `astro.config.ts`
- 포스트 스키마: `src/content/config.ts`
- SEO Head: `src/components/BaseHead.astro`
- 포스트 리스트/정렬 로직: `src/utils/post.ts`
- 로고·파비콘·앱 아이콘: `scripts/generate-logo.mjs`가 `public/icon.svg`(헤더가 인라인으로 쓰는 사본 `src/assets/logo.svg` 포함. 헤더 로고의 움직임은 `global.css`의 "Logo" 블록), `favicon.ico`, `apple-touch-icon.png`, `192x192.png`, `512x512.png`, 404 페이지 그림 `lost.svg`를 만들고 `manifest.webmanifest`의 `theme_color`를 맞춘다. 색은 스크립트의 `CHOSEN`으로 고르고, 후보 색 배합 전체는 `docs/logo-palettes.html`에서 본다(같은 스크립트가 생성).

## 참고

- README에 설치·글 작성·번역·배포 방법을 정리해 두었음. 실제 동작은 소스와 설정 파일을 함께 확인할 것.
