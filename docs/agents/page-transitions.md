# 페이지 전환 (ClientRouter)

페이지를 옮길 때 브라우저가 문서를 새로 불러오지 않고, Astro의 ClientRouter가 새 페이지를 받아 지금 문서와 바꿔 끼운다(view transition).

## 스크립트가 도는 횟수

- 페이지에 딸린 `<script>`는 한 방문 동안 한 번만 실행된다. 페이지마다 다시 해야 하는 설정(예: `src/layouts/BlogPost.astro`의 맨 위로 버튼 관찰)은 실행 시점에 한 번 하고 `astro:page-load`에서 다시 한다.
- `is:inline` 스크립트는 반대로 페이지마다 다시 실행되므로, 리스너를 한 번만 달도록 막는다(`src/components/ThemeProvider.astro`).

## 조심할 것

- 들어오는 문서의 `<html>`에는 테마 클래스가 없다(서버는 테마를 모른다). `src/components/ThemeProvider.astro`가 `astro:before-swap`에서 들어올 문서에 미리 `dark`를 넣는다. 교체 뒤에 넣으면 새 페이지가 잠깐 라이트로 스타일되어, 다크 모드에서 색 전환이 있는 요소(카드, 링크, 칩)가 흰색에서 어두워지며 번쩍인다. `<html>`에 상태를 더 둘 때도 같은 방법을 쓴다.
- `transition:persist`인 요소(헤더, 배경)는 옛 페이지에서 떼어 새 페이지에 다시 붙는다. 다시 붙은 요소에서는 끝난 CSS 애니메이션이 처음부터 다시 돈다. `src/scripts/motion/persist.ts`가 교체 전에 끝나 있던 애니메이션을 교체 뒤에 다시 끝낸다.
- 교체 중에 새 페이지의 스크롤 위치로 뛰는 것은 스크롤이 아니다. 헤더 축소는 그동안 멈춘다(`src/scripts/motion/header.ts`).
