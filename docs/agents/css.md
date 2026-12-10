# CSS를 고칠 때 (Tailwind 4)

- Tailwind 4는 실제 cascade layer를 쓴다. `@layer components` 안의 규칙은 선택자가 아무리 구체적이어도 유틸리티 클래스에 진다. 유틸리티를 이겨야 하는 규칙(`#post-content pre`, `.post-card:hover .post-card-link` 등)은 레이어 밖에 쓴다.
- `backdrop-filter`는 접두사 없이 한 번만 쓴다. `-webkit-backdrop-filter`를 같이 쓰면 빌드에서 접두사 없는 쪽이 지워져 Chrome에서 흐림이 사라진다. (guard `css/no-webkit-backdrop`)
- `!important`를 쓰지 않는다. 레이어 안의 `!important`는 레이어 밖의 규칙을 모두 이긴다. 유리가 그려지기 전(첫 화면, WebGL2가 없는 브라우저)에 보이는 키트의 CSS 대체 모양을 덮어쓸 때 쓰면, 키트의 `[data-glass-ready]` 규칙까지 이겨 그려진 유리 뒤에 배경이 남는다. (guard `css/no-important`)
- Astro 컴포넌트의 `<style>`에서 `@apply`를 쓰려면 맨 위에 `@reference "../styles/global.css";`가 있어야 한다. (guard `css/apply-needs-reference`)
