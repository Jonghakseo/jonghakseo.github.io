# Liquid Glass UI (키트 원본)

[Liquid Glass UI](https://liquidglass.onemorethink.dev/docs) v3.2. [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) `476bd84`의 `button`·`tabs` 항목에서 쓰는 파일만 복사했다.

**고치지 않는다.** 모양이 셰이더 상수에 달려 있어 그대로 복사해 쓰는 것이 키트의 규칙이다. 바꾸고 싶은 것은 props와 class로만 바꾼다. guard(`kit/pristine`)가 파일을 `MANIFEST.json`에 적힌 해시와 대조하고, lint·format·타입 검사·knip에서는 빠져 있다. 이 README와 `MANIFEST.json`만 이 저장소가 쓴 것이다.

원본은 합쳐서 300KB쯤 된다. 아래 요약으로 충분하면 열지 않는다.

## 쓰는 곳

키트는 `src/components/glass/`에서만 import한다(lint가 막는다).

- `HeaderBar.tsx`: 로고와 원형 버튼 둘은 `GlassButton`, 메뉴는 `GlassLens`를 얹은 탭바
- `ToTopButton.tsx`: `GlassButton material="tinted"`

## API 요약

- `GlassButton` (`glass-button.tsx`). 그 밖의 버튼 props(`onClick`, `aria-*`)도 받는다.
  - `material`: `clear`(기본, 뒤 화면을 굴절) 또는 `tinted`(버튼 자신의 CSS 배경색 유리)
  - `size`: `sm` | `md` | `lg` | `xl`
  - `icon`, `iconPosition`(`start` | `end`)
  - `tint`: clear 유리가 뒤를 덮는 정도(0~1)
  - `pull`: 누른 채 끌면 따라오며 늘어난다(기본 `true`)
  - `asChild`: `<button>` 대신 하나뿐인 자식 요소(`<a>` 등)에 유리를 입힌다
  - `tempo`, `className`
- `GlassLens` (`glass-lens.tsx`): 탭바·세그먼트의 미끄러지는 렌즈.
  - props: `value`(선택값. 바뀌면 렌즈가 이동, `null`이면 선택 없음), `orientation`, `disabled`
  - 컨테이너(`data-glass-host`, `relative isolate`)의 첫 자식으로 둔다. 옵션은 `role="tab"` 또는 `role="radio"`이고, 선택된 옵션 안에 `data-glass-highlight` 요소를 둔다. 그 요소의 배경색과 모서리가 렌즈의 색과 모서리가 된다.
  - 렌즈가 보이는 동안 컨테이너에 `data-glass-moving`(하이라이트를 숨길 때)과 `data-glass-traveling`(선택된 라벨을 미선택 색으로 칠할 때)이 붙는다.
- `GlassLayer` (`glass-layer.tsx`): 위 둘이 유리를 그리는 층.
  - 호스트는 첫 유리 프레임이 그려지기 전까지 자기 CSS 모양(대체 모양)으로 보이고, 그려지면 `data-glass-ready`가 붙어 배경·테두리·그림자를 버린다. WebGL2가 없으면 대체 모양이 그대로 남는다.
  - clear 유리는 그려진 색에 따라 `data-glass-tone`(`light` | `dark`)을 단다.
- `engine.ts`(모든 유리가 나눠 쓰는 WebGL2 엔진)와 `dom-snapshot.ts`(유리 뒤의 DOM을 캔버스에 그림)는 직접 쓰지 않는다.

## 올리기

1. 새 버전의 같은 파일로 덮어쓴다. 이 README와 `MANIFEST.json`은 남긴다.
2. `@ui-sdk/core`·`@ui-sdk/react`를 키트가 지정한 버전에 맞춘다.
3. `pnpm guard --record-kit`으로 `MANIFEST.json`의 해시를 새 파일로 다시 적고, `version`과 `source`를 고친다.
