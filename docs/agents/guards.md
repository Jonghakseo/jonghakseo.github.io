# 가드

도구가 지킬 수 있는 규칙은 도구가 지킨다. 규칙을 미리 다 읽지 않아도 되고, 어기면 실패 메시지가 규칙 이름과 읽을 문서를 알려 준다.

## 언제 도나

| 시점                                         | 하는 일                                                                                                                                               |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 커밋 (`lefthook.yml`, `pnpm install`이 설치) | 스테이징된 파일(.jsonc, .mdx, .html, .webmanifest 포함)을 oxfmt로 고쳐 다시 스테이징 → oxlint → `guard --cached`                                      |
| `pnpm verify`                                | lint, format, guard, generated, knip, types, test를 차례로. 통과한 단계는 한 줄, 실패한 단계는 출력 끝 30줄과 전체 로그 경로(실행마다 임시 폴더 하나) |
| CI (`.github/workflows/deploy.yml`)          | `pnpm verify` 다음 `pnpm build`                                                                                                                       |

`pnpm verify lint guard`처럼 단계를 골라 돌릴 수 있다. 각 단계는 `package.json`의 같은 이름 스크립트다(types는 `check`, generated는 `generated:check`). 단계가 실패했을 때 커밋하지 않은 글(`src/content/post/`의 추적하지 않는 파일)이 있으면 그 폴더를 알려 준다. 초안도 types, test, build가 읽기 때문이다.

## 린트 (`oxlint.config.ts`)

- correctness 규칙은 모두 오류이고, 경고도 실패로 친다(`--deny-warnings`).
- `import/no-cycle`: 순환 import 금지. `@/components/*`·`@/layouts/*` 별칭으로 import한 `.astro` 파일은 따라가지 못한다(알려진 한계).
- `no-restricted-imports`로 의존 방향을 지킨다. pages → layouts → components → utils·data·`src/scripts/`·site config 순서로만 import한다(layouts는 pages를 import하지 않는다). Liquid Glass 키트(`src/components/liquid-glass/`)는 `src/components/glass/`에서만 쓴다. `astro:content`의 `getCollection`은 `src/utils/post.ts`에서만 쓰고, 다른 곳은 `getPosts()`를 쓴다(Astro 5는 컬렉션 순서를 보장하지 않는다).

## knip (`knip.jsonc`)

쓰이지 않는 파일·export·의존성을 찾는다. 키트는 원본 그대로 두므로 검사에서 뺀다. 손으로 돌리는 스크립트는 `package.json`의 scripts에 올려 두어야 knip이 진입점으로 본다.

## guard (`scripts/guard.mjs`)

린트가 못 보는 규칙을 검사한다. 규칙은 `scripts/guard/`에 주제별로 있다.

| 규칙                   | 지키는 것                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `css/*`                | Tailwind 4와 키트의 CSS 함정(`docs/agents/css.md`의 "함정"에 규칙마다 적음)                  |
| `budgets/size`         | 파일 크기(아래 budgets)                                                                      |
| `generated/listed`     | 생성 파일 목록과 포매터·검색 제외 목록이 양쪽으로 맞는지(아래 generated)                     |
| `kit/pristine`         | 키트가 복사한 그대로인지(`src/components/liquid-glass/README.md`)                            |
| `content/translations` | 원문과 번역본의 짝(`README.md`의 "번역본"), 짝 없는 번역본                                   |
| `docs/paths`           | 문서(`AGENTS.md`, `README.md`, `docs/agents/`, 키트 README)에 적힌 경로가 있는지             |
| `docs/map`             | `AGENTS.md`가 `src/` 바로 아래 폴더, 라우트의 첫 단계, `docs/agents/`의 모든 문서를 적었는지 |

- 규칙 하나는 `{ id, doc, check(repo) }`이고, `check`는 `{ file, line?, message }` 목록을 돌려준다. `repo`에는 `files`(git이 아는 파일), `own`(그중 키트·생성 파일·글을 뺀 것), `read`(문자열), `bytes`(Buffer), `exists`(목록의 파일이나 그 파일을 담은 폴더, 대소문자 구분, 파일 시스템은 보지 않음), `generated`, `git`이 있다. `--cached`이면 파일 목록과 내용을 모두 인덱스에서 읽어, 커밋될 모습 그대로 검사한다. 새 규칙은 주제 파일에 더하고 `guard.mjs`의 `rules`에 넣는다. `doc`이 가리키는 문서나 `#제목`이 없으면 guard가 실패한다.
- 한 줄만 예외로 둘 때는 그 줄이나 주석만 있는 윗줄에 `guard-allow <규칙 id>: <이유>` 주석을 단다. 이유가 없으면 예외로 치지 않는다.
- `docs/paths`: 코드 스팬은 저장소 루트에서, 다음에 문서 폴더에서 찾는다. `/`와 확장자가 있으면 첫 폴더가 없어도 경로로 보고(지운 폴더를 가리키면 잡힌다), 어느 파일 경로의 끝(`motion/springs.ts`)이어도 된다. 파일 이름만 적으면 루트나 문서 옆, 같은 줄에 적힌 폴더 안에 있어야 한다. 링크 대상은 문서 폴더 기준이고, `#제목`은 그 문서의 제목인지 본다. `.nvmrc`는 루트 파일로 보고, `.md`는 확장자, 스타일에 있는 클래스(`.wallpaper`)는 클래스로 본다.
- 키트를 올린 뒤에는 `pnpm guard --record-kit`으로 해시를 다시 적는다.

## budgets

`scripts/guard/budgets.json`: 파일 크기 한도. 파일은 한 곳만 고칠 때도 통째로 읽히므로, 한도를 넘으면 주제별로 나눈다.

- `limits`: 확장자별 한도. 코드는 줄 수, `.md`는 바이트.
- 파일별 한도는 그 확장자 한도와 같은 단위로 적는다(다르면 비교할 수 없어 guard가 알려 준다). 한도를 넘으면 메시지에 그 항목의 `why`가 함께 나온다.
- `files`: 파일별 한도. `why`가 꼭 있어야 한다. 확장자 한도보다 느슨한 예외는 파일이 확장자 한도 안으로 줄면 필요 없으므로, guard가 항목을 지우라고 알려 준다. `AGENTS.md`는 매 세션 통째로 읽히므로 확장자 한도보다 엄격하다.

## generated

생성 파일은 `.gitattributes`에 `linguist-generated`로 한 번만 적는다(정확한 경로만). 스크립트가 쓰고 손으로 고치지 않는다.

- guard(`generated/listed`): 목록의 파일이 `.oxfmtrc.json`의 `ignorePatterns`(포매터가 건드리지 않게)와 `.ignore`(검색에서 빠져 스크립트가 검색되게)에도 있는지 본다. 거꾸로 `.ignore`의 파일 항목과 `ignorePatterns` 중 파일 경로와 똑같은 항목도 생성 파일 목록에 있어야 한다. 폴더와 glob 항목(`node_modules`, `src/content`, `*.min.js` 등)은 보지 않는다.
- `pnpm generated:check`(verify의 generated 단계): 파일이 스크립트가 쓰는 내용과 같은지 본다. 로고 스크립트는 텍스트 출력(SVG, 팔레트 시트, manifest의 theme_color)을 그대로 비교하고, PNG·ICO는 플랫폼마다 래스터화가 조금 달라 비교하지 않는다. 배경 스크립트는 배경 띠 CSS의 색을 webp에서 다시 뽑아 채널마다 ±2 안인지 본다.
- 생성 스크립트는 `pnpm generate:logo`, `pnpm generate:wallpaper`로 돌린다.
