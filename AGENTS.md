# AGENTS.md

Astro 5 정적 블로그(`astro-theme-cactus`를 고쳐 씀): TypeScript, Tailwind CSS 4, MD/MDX 콘텐츠 컬렉션, Pagefind 검색, React 19 아일랜드([Liquid Glass UI](https://liquidglass.onemorethink.dev/docs)). `main`에 푸시하면 GitHub Pages(`https://jonghakseo.github.io/`)로 배포된다.

## 지도

- `src/pages/`: 라우트. `index`, `about`, `404`, `posts/[...page]`(목록), `posts/[slug]`(글), `tags/index`, `tags/[tag]/[...page]`, `translations/[slug]`(번역본, 목록에 없음), `og-image/[slug].png`(Satori), `rss.xml`
- `src/layouts/`: `Base.astro`(공통 head·헤더·배경), `BlogPost.astro`(글)
- `src/components/`: 공통 UI와 `blog/`(Hero, TOC, PostPreview), `layout/`(Header, Footer). `Panel.astro`는 내용용 패널(CSS 유리)
- `src/components/glass/`: 키트를 쓰는 React 아일랜드(`HeaderBar`, `ToTopButton`)
- `src/components/liquid-glass/`: Liquid Glass UI 키트 원본. 고치지 않고, 열기 전에 그 안의 `README.md`(API 요약)를 본다
- `src/scripts/`: 클라이언트 스크립트. `motion/`(유리 곁의 모션), `translation-toggle.ts`(글의 언어 토글), `wallpaper.ts`(다른 테마의 배경을 나중에 받음)
- `src/styles/`: `global.css`가 진입점이고 주제별 파일을 import한다
- `src/content/`: `config.ts`(post 스키마, zod), `post/<slug>/index.md`(글)
- `src/utils/`: 날짜, 글 목록·정렬, TOC, reading-time. 글 목록은 `getPosts()`로 가져온다(Astro 5는 컬렉션 순서를 보장하지 않는다)
- `src/data/`: 타입, About 페이지 내용(`about.ts`)
- `src/assets/`: 이미지, OG 이미지 글꼴, 헤더가 인라인으로 쓰는 로고
- `src/types/`: 타입 선언(Pagefind UI)
- `src/site.config.ts`: 사이트 메타·메뉴
- `scripts/`: 생성 스크립트(`generate-logo.mjs`, `generate-wallpaper.mjs`), 빌드 뒤 글꼴을 쓰는 글자만 남기는 `font-subset.mjs`, `new-post.mjs`, `guard.mjs`, `verify.mjs`
- 설정: `astro.config.ts`(도메인·마크다운 플러그인), `oxlint.config.ts`, `.oxfmtrc.json`, `knip.jsonc`, `lefthook.yml`

## 명령

- `pnpm verify`: lint, format, guard, generated, knip, types, test를 한 번에. 통과한 단계는 한 줄만 나온다
- `pnpm dev`, `pnpm build`(Pagefind 인덱싱 포함), `pnpm preview`
- `pnpm new-post <slug>`(`--lang en`, `--translate`): 글이나 번역본의 뼈대. 글 쓰는 법은 `README.md`
- `pnpm generate:logo`, `pnpm generate:wallpaper`: 생성 파일 다시 만들기
- 커밋 훅이 스테이징된 파일을 포맷하고 lint와 guard를 돌린다

## 규칙

도구가 지킬 수 있는 규칙(의존 방향, 키트 원본 유지, CSS 함정, 파일 크기, 생성 파일, 번역 짝, 문서 속 경로)은 lint와 guard가 지킨다. 어기면 메시지가 이유와 읽을 문서를 알려 준다. 도구가 못 보는 것만 적는다.

- 생성 파일(`.gitattributes`의 linguist-generated)은 손으로 고치지 않고 스크립트를 고쳐 다시 돌린다.
- 페이지에 딸린 `<script>`는 방문당 한 번만 돈다(ClientRouter). 페이지마다 할 일은 `astro:page-load`에서 다시 한다.
- 마크다운 플러그인(`astro.config.ts`)을 고친 뒤에는 `.astro/`를 지우고 빌드한다. 지우지 않으면 콘텐츠 캐시가 글을 예전 플러그인으로 렌더한 그대로 쓴다.

## 고치기 전에 읽을 곳

- 유리·헤더·패널·배경·모션: `docs/agents/glass.md`
- 페이지 전환(스크립트 실행, 테마, persist): `docs/agents/page-transitions.md`
- CSS(파일 배치, Tailwind 4 함정): `docs/agents/css.md`
- 가드(커밋 훅, verify, lint·guard 규칙, 크기 예산, 생성 파일): `docs/agents/guards.md`
