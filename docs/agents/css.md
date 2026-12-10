# CSS를 고칠 때 (Tailwind 4)

## 파일

`src/styles/global.css`가 진입점이다. Tailwind와 typography 플러그인, `tailwind.config.mts`(typography 설정만)를 불러오고, 아래 파일을 cascade 순서대로 import한다. `prefers-reduced-motion` 재정의는 각 파일의 끝에 둔다.

- `src/styles/theme.css`: 색(`--theme-*`, 라이트·다크), 글꼴, 기본 요소, Cactus 링크와 제목. 글꼴은 전체 글꼴과, 빌드가 페이지에 쓰인 글자만 남겨 만드는 부분집합(`scripts/font-subset.mjs`) 두 면이다. 부분집합은 `dist`에만 있고, `pnpm dev`는 그 주소에 전체 글꼴을 내준다
- `src/styles/font-fallback.css`: Wanted Sans가 오기 전에 대신 그리는 시스템 글꼴 면들. 폭과 위아래 높이를 Wanted Sans에 맞춰 글꼴이 와도 아무것도 움직이지 않게 한다(CLS). 보정값은 사이트 전체 글을 Chrome에서 두 글꼴로 그려 잰 것이라, 글꼴을 바꾸면 다시 재야 한다
- `src/styles/surfaces.css`: 배경, 칩, 검색 시트, 글 카드, 글 속 미디어, 패널, 헤더 탭바, 유리 버튼의 다크 대체 모양
- `src/styles/jelly.css`: 패널의 눌림과 포인터 하이라이트
- `src/styles/motion.css`: 스프링 곡선, 헤더 축소, 페이지 전환, 검색 시트·맨 위로 버튼·칩의 움직임
- `src/styles/logo.css`: 헤더 로고
- `src/styles/wallpaper-strip.css`: 생성 파일(`pnpm generate:wallpaper`)

빌드는 CSS를 파일로 두지 않고 페이지마다 `<style>`로 넣는다(`astro.config.ts`의 `inlineStylesheets`). 첫 화면이 CSS 파일을 받는 왕복을 기다리지 않게 하려는 것이라, CSS가 커질수록 모든 페이지의 HTML이 커진다.

Tailwind는 `src/`의 파일만 훑어(`global.css`의 `source("../")`) 클래스 이름처럼 보이는 낱말을 찾아 유틸리티를 만든다. `src/` 안에서는 주석에 `table`, `italic` 같은 낱말만 써도 쓰지 않는 CSS가 생긴다. `docs/`와 `scripts/`의 글은 훑지 않는다.

## 함정

- Tailwind 4는 실제 cascade layer를 쓴다. `@layer components` 안의 규칙은 선택자가 아무리 구체적이어도 유틸리티 클래스에 진다. 유틸리티를 이겨야 하는 규칙(`#post-content pre`, `.post-card:hover .post-card-link` 등)은 레이어 밖에 쓴다.
- `backdrop-filter`는 접두사 없이 한 번만 쓴다. `-webkit-backdrop-filter`를 같이 쓰면 빌드에서 접두사 없는 쪽이 지워져 Chrome에서 흐림이 사라진다. (guard `css/no-webkit-backdrop`)
- `!important`를 쓰지 않는다. 레이어 안의 `!important`는 레이어 밖의 규칙을 모두 이긴다. 유리가 그려지기 전(첫 화면, WebGL2가 없는 브라우저)에 보이는 키트의 CSS 대체 모양을 덮어쓸 때 쓰면, 키트의 `[data-glass-ready]` 규칙까지 이겨 그려진 유리 뒤에 배경이 남는다. (guard `css/no-important`)
- 같은 까닭으로 Tailwind의 important 수식어(`!bg-white`, `bg-white!`, `sm:!border`, `@apply !bg-white`)를 배경·테두리·그림자·ring·backdrop 유틸리티에 쓰지 않는다(guard는 `.astro`·`.tsx`·`.ts`·`.css` 파일을 한 줄씩 본다). 키트의 `[data-glass-host][data-glass-ready]` 규칙은 레이어 밖의 `!important`로 바로 이 속성들(background, border-color, box-shadow, backdrop-filter)을 지우는데, 레이어 안의 important 유틸리티가 그것을 이긴다. 유리 버튼의 여백·크기 수식어(`!px-0`, `[&_svg]:!size-7`)는 괜찮다. (guard `css/important-utility`)
- Astro 컴포넌트의 `<style>`에서 `@apply`를 쓰려면 맨 위에 `@reference "../styles/global.css";`가 있어야 한다. (guard `css/apply-needs-reference`)
