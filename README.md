# jonghakseo.github.io

[JongHak's Blog](https://jonghakseo.github.io/) — 개인 블로그 소스입니다. Astro로 정적 사이트를 빌드해 GitHub Pages에 배포합니다.

## Stack

- [Astro](https://astro.build/) 5 + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) 4
- React 19 + [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs) (헤더의 유리 버튼과 탭바)
- Content Collections (MD / MDX)
- [Pagefind](https://pagefind.app/) 정적 검색
- [Satori](https://github.com/vercel/satori) 기반 OG 이미지 자동 생성

Liquid Glass UI는 npm 패키지가 아니라 파일을 복사해 쓰는 키트입니다. `src/components/liquid-glass/`에 원본 그대로 들어 있으며 고치지 않습니다. 키트가 쓰는 `@ui-sdk/core`·`@ui-sdk/react`는 베타라서 키트가 지정한 버전에 고정합니다.

## Commands

패키지 매니저는 `pnpm`(`packageManager` 필드에 고정), Node 버전은 `.nvmrc` 기준입니다.

| Command                   | Action                                                          |
| :------------------------ | :-------------------------------------------------------------- |
| `pnpm install`            | 의존성 설치 (커밋 훅도 설치)                                    |
| `pnpm dev`                | 로컬 개발 서버 실행                                             |
| `pnpm build`              | `./dist`로 프로덕션 빌드 (Pagefind 검색 인덱스 포함)            |
| `pnpm preview`            | 빌드 결과 로컬 미리보기                                         |
| `pnpm new-post <slug>`    | 글 뼈대 만들기 (`--lang en`, `--translate`)                     |
| `pnpm verify`             | lint·format·guard·생성 파일·knip·타입·테스트를 한 번에          |
| `pnpm format`             | Oxfmt 포맷 (`format:check`는 검사만)                            |
| `pnpm generate:logo`      | 로고·파비콘·앱 아이콘 다시 만들기 (`scripts/logo/palettes.mjs`) |
| `pnpm generate:wallpaper` | 배경과 그 띠 다시 만들기                                        |

커밋할 때 훅(`lefthook.yml`)이 스테이징된 파일을 포맷하고 lint와 구조 검사(`scripts/guard.mjs`)를 돌립니다. 검사의 종류와 규칙은 `docs/agents/guards.md`에 있습니다.

## Structure

```
src/
├── pages/          # 라우트 (index, about, posts, tags, ko, rss.xml, og-image)
├── layouts/        # Base, BlogPost 레이아웃
├── components/     # 공통 UI, blog 전용, glass(유리 아일랜드), liquid-glass(키트 원본)
├── scripts/        # 클라이언트 스크립트 (모션, 배경)
├── styles/         # global.css(진입점)와 주제별 스타일
├── content/post/   # 블로그 글 (디렉터리명 = slug)
├── data/           # 타입, About 페이지 내용
├── utils/          # 날짜/포스트 정렬/TOC/reading-time
└── site.config.ts  # 사이트 메타 및 메뉴
scripts/            # 생성 스크립트, new-post, guard, verify
docs/agents/        # 코드를 고치기 전에 읽는 문서 (AGENTS.md에서 연결)
public/             # 정적 자산 (favicon, fonts, resume 등)
```

주요 설정 파일: `astro.config.ts` (도메인·마크다운 플러그인), `src/content/config.ts` (포스트 스키마), `src/styles/global.css` (Tailwind 진입점), `tailwind.config.mts` (typography 플러그인 설정), `oxlint.config.ts` (린트와 의존 방향)

## Writing a post

`pnpm new-post <slug>`가 `src/content/post/<slug>/index.md`를 오늘 날짜로 만듭니다(영어 글은 `--lang en`). 디렉터리명이 그대로 URL slug가 됩니다. 스키마는 `src/content/config.ts`에서 zod로 검증하므로, 제목과 설명을 채우기 전에는 빌드가 멈춥니다.

| Property (\* required) | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| `title` \*             | 최대 60자                                            |
| `description` \*       | 20~160자. SEO description으로 사용                   |
| `publishDate` \*       | `YYYY-MM-DD`                                         |
| `updatedDate`          | `YYYY-MM-DD`. 지정하면 목록 정렬이 이 값을 우선 사용 |
| `tags`                 | 소문자로 정규화 + 중복 제거                          |
| `coverImage`           | `{ src, alt }`                                       |
| `ogImage`              | 생략하면 Satori로 자동 생성                          |
| `lang`                 | `ko` \| `en` (기본 `en`)                             |
| `translationSlug`      | 같은 글의 다른 언어 버전을 연결하는 slug             |
| `translationQuality`   | `draft` \| `reviewed` \| `final`                     |

### 번역본

영어가 기본(`/`)이고 한국어는 `/ko/`입니다. 헤더에서 같은 페이지의 언어를 바꿉니다. 글 주소는 원문의 slug를 공유합니다(예: `/posts/my-post/`, `/ko/posts/my-post/`).

- `pnpm new-post my-post --translate`가 번역본(`my-post-en`, 원문이 영어면 `-ko`)을 만들고 원문에 `translationSlug`를 적음
- 원문(예: `my-post`)에 `translationSlug: "my-post-en"`을 지정
- 번역본(`my-post-en`)은 원문과 다른 `lang`과 `translationQuality`를 지정하고 `translationSlug`는 비워둠(`pnpm guard`가 검사)
- 홈·목록·태그·RSS는 해당 언어의 제목과 설명을 쓰며, 발행일·태그는 원문 기준. 번역이 없으면 원문과 언어 안내를 표시함
- 두 버전 모두 사이트맵에 포함되고 Pagefind는 HTML 언어별로 검색 인덱스를 생성함

## Deploy

`.github/workflows/deploy.yml`이 PR과 `main` push에서 `pnpm verify`(린트·포맷·구조 검사·생성 파일·knip·타입 검사·메타 렌더링 테스트)와 프로덕션 빌드를 실행합니다. PR에서는 배포하지 않으며, `main` push 또는 수동 실행에서만 GitHub Pages로 배포합니다.

## Credit

[astro-theme-cactus](https://github.com/chrismwilliams/astro-theme-cactus)를 기반으로 커스터마이징했습니다.

## License

MIT
