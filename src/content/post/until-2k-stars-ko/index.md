---
title: "오픈소스 프로젝트가 스타 2천 개를 받기까지"
publishDate: "2024-08-17"
description: "크롬 확장 프로그램용 보일러플레이트를 만들고 GitHub에서 스타 2천 개를 받기까지 배운 것들을 돌아봅니다."
tags: ["open-source"]
lang: "ko"
translationQuality: "draft"
---

GitHub 저장소를 통해 이 블로그에 오신 분들은 이미 아시겠지만, 저는 크롬 확장 프로그램을 좀 더 쉽게 개발할 수 있도록 [오픈소스 보일러플레이트](https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite)를 만들어 관리하고 있습니다.

2023년 초에 이 프로젝트를 시작할 때만 해도 크롬 확장 프로그램을 개발할 때도 Vite를 써 보면 좋겠다는 가벼운 마음이었습니다.
그런데 많은 분이 응원해 주시고 피드백을 주신 덕분에 처음과는 꽤 많이 달라졌습니다.

<a href="https://star-history.com/#Jonghakseo/chrome-extension-boilerplate-react-vite&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=jonghakseo/chrome-extension-boilerplate-react-vite&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=jonghakseo/chrome-extension-boilerplate-react-vite&type=Date" />
   <img alt="GitHub 스타 수 변화 추이" src="https://api.star-history.com/svg?repos=jonghakseo/chrome-extension-boilerplate-react-vite&type=Date" width="800" height="533" />
 </picture>
</a>

얼마 전에는 GitHub에서 받은 **스타가 2천 개**를 넘었습니다.
이를 기념해서 그동안 프로젝트를 어떻게 꾸려 왔는지 돌아보고, 그 과정에서 배운 것들을 나눠 보려고 합니다.

## 1. 오픈소스 프로젝트를 시작하다

![초기 보일러플레이트](../until-2k-stars/legacy.png)

2023년 초, 크롬 확장 프로그램을 개발하는 데 쓸 만한 도구를 찾고 있었습니다.
그런데 기존의 webpack 기반 보일러플레이트는 다들 비슷비슷해서 딱히 손이 가지 않았습니다.

당시 저는 Vite 생태계의 가능성을 크게 보고 있었고, 크롬 확장 프로그램 개발에도 Vite를 써 보고 싶었습니다.

## 2. 하나씩 기능을 더하다

초기에는 구조가 단순했습니다. 콘텐츠 스크립트나 새 탭 페이지 등 크롬 확장 프로그램의 각 부분을 React 컴포넌트로 작성하고 빌드할 수 있도록 Vite와 Rollup을 설정한 정도였습니다.

크롬 확장 프로그램은 로컬에서 빌드한 파일을 브라우저에 불러와서 개발하다 보니 코드를 수정할 때마다 다시 빌드해야 했습니다.
빌드가 끝나면 변경 사항을 확인하기 위해 확장 프로그램을 다시 로드하거나 페이지를 새로고침하는 일도 매번 직접 해야 했고요.

이게 불편해서 빌드가 끝나면 자동으로 확장 프로그램을 다시 로드하는 기능을 만들었습니다.
이 기능에는 Hot Module Replacement(HMR) 대신 Hot Rebuild & Reload/Refresh(HRR)라는 이름을 붙였습니다.
구현은 간단했습니다. 빌드가 끝나면 웹소켓으로 신호를 보내 `chrome.runtime.reload()`나 `window.location.reload()`를 호출하도록 했습니다.

이외에도 Manifest V3를 지원하고, 좀 더 안정적으로 확장 프로그램을 개발할 수 있도록 타입도 제공했습니다.

[utils/vite.ts#L8-L16](https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite/blob/legacy/utils/vite.ts#L8-L16)

```typescript
export const getPlugins = (isDev: boolean): PluginOption[] => [
	makeManifest({ getCacheInvalidationKey }),
	customDynamicImport(),
	// You can toggle enable HMR in background script or view
	addHmr({ background: true, view: true, isDev }),
	isDev && watchRebuild({ afterWriteBundle: regenerateCacheInvalidationKey }),
	// For fix issue#177 (https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite/issues/177)
	inlineVitePreloadScript(),
];
```

하지만 당시에는 문제도 많았습니다. 제가 Vite의 preload 기능을 제대로 이해하지 못한 탓에 확장 프로그램 내에서 모듈 타입을 지원하지 않는 일부 실행 환경에서는 import 오류가 발생했습니다.
게다가 컴포넌트 하나만 수정해도 프로젝트 전체를 다시 빌드해야 해서 프로젝트 규모가 커질수록 빌드 시간도 길어졌습니다.

이런 문제들을 해결하는 게 쉽지 않았습니다. 종종 버겁게 느껴졌고, 이 프로젝트가 과연 얼마나 더 발전할 수 있을지, 정말 쓸모가 있는지 의문이 들기도 했습니다.

돌이켜 보면 개인적인 일과 오픈소스 프로젝트에서 생긴 문제들이 겹치면서 좀 지쳤던 것 같습니다.
그래도 이 경험 덕분에 오픈소스 프로젝트를 운영하면서 어떤 점을 조심하고 또 개선해야 할지 배웠습니다.
마음의 부담에 짓눌리지 않고 여유를 갖고 하나씩 천천히, 꼼꼼하게 살펴보는 게 중요하더군요.

## 3. 스타 1천 개를 받다

![GitHub 스타가 1천 개를 넘었을 때](../until-2k-stars/1050.png)

그렇게 프로젝트를 이어 가다 작년 11월에 GitHub 스타가 1천 개를 넘었습니다.
스타 1천 개를 계기로 프로젝트를 돌아보면서 그동안 많은 분이 보내 주신 응원과 지지가 참 감사했습니다.

보일러플레이트 덕분에 시간과 수고를 많이 덜었다며 감사 메일을 보내 주신 분들이 있었습니다.
적극적으로 기여하고 싶으니 도움이 필요하면 꼭 알려 달라는 분들도 계셨습니다.
이슈를 통해 사용 후기를 남겨 주시거나 PR로 유용한 기능을 추가해 주신 분들도 있었고요.

이때 이야기는 다른 블로그에 [GitHub 스타 1천 개를 받으며 배운 것들](https://nookpi.tistory.com/188)이라는 글로 좀 더 자세히 적어 두었으니 관심 있는 분들은 읽어 보셔도 좋겠습니다.
(한국어로 쓴 글입니다.)

많은 분의 응원에 힘입어 프로젝트를 계속 발전시켜 나가기로 했습니다.
그동안 해 보고 싶은 건 많았지만 시간이 꽤 걸릴 것 같아 선뜻 손을 대지 못하고 있었습니다.
이번에는 보일러플레이트의 근본적인 한계를 해결하기 위해 아예 구조를 새로 설계하기로 했습니다.

[Boilerplate Redesign #400](https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite/issues/400)

![보일러플레이트 재설계 계획](../until-2k-stars/redesign.png)

## 4. 프로젝트를 다시 설계하다

![페이지별 빌드 구조](../until-2k-stars/rebuild.png)

보일러플레이트를 개발하면서 가장 답답했던 건 프로젝트가 커질수록 빌드 시간이 길어진다는 점이었습니다.
기존 구조에서는 새 탭(NewTab) 컴포넌트 하나만 수정해도 팝업(Popup)과 설정(Option) 페이지까지 전부 다시 빌드해야 했습니다.
프로젝트가 커질수록 기다리는 시간도 길어질 수밖에 없었죠.

이 문제를 해결하기 위해 프로젝트를 모노레포로 바꾸고 각 페이지를 독립적으로 빌드할 수 있게 했습니다.
이제 수정한 페이지만 빌드하면 되니 빌드가 끝난 뒤 변경 사항을 반영하는 과정도 개선할 수 있었습니다.
HRR(Hot Rebuild & Reload/Refresh)도 손봐서 빌드한 대상에 따라 확장 프로그램을 다시 로드할지, 페이지를 새로고침할지 결정하도록 했습니다.

모노레포의 장점도 십분 활용할 수 있었습니다. 페이지별로 독립적으로 개발하고 빌드하면서도 복잡한 설정이나 여러 페이지에서 함께 쓰는 리소스는 별도 패키지로 관리할 수 있었습니다.

각 페이지에서 크롬 확장 프로그램의 스토리지를 손쉽게 쓸 수 있게 됐고, 개발 중에도 다국어 지원처럼 크롬이 기본으로 제공하는 API를 편하게 활용할 수 있게 됐습니다.

저는 이런 기능들을 부담 없이 추가할 수 있었고, 보일러플레이트를 쓰는 개발자 입장에서는 필요 없는 기능을 쉽게 빼고 쓸 수 있었습니다.

현재 보일러플레이트가 제공하는 기능을 몇 가지 소개하면 다음과 같습니다.

- Hot Module Reload/Refresh(HMR) 지원
- 확장 프로그램을 직접 다시 로드할 필요 없는 다국어(i18n) 지원
- 간편하게 쓸 수 있는 스토리지 API(`createStorage`, `useStorage`)
- Tailwind CSS 기본 지원 및 확장 가능한 UI 컴포넌트 패키지
- 배포용 확장 프로그램 압축 명령어(`pnpm zip`)
- 그 외 여러 기능들…

## 5. 기여자와 커뮤니티

이 프로젝트가 여기까지 올 수 있었던 건 많은 분이 다양한 방식으로 기여해 주신 덕분입니다.

제가 미처 생각하지 못했던 버그를 이슈로 남겨 주신 분들, 버그를 고치거나 유용한 기능을 추가하는 PR을 기꺼이 올려 주신 분들, 다른 개발자가 올린 이슈에 댓글로 해결 방법을 알려 주신 분들, 보일러플레이트를 쓰면서 불편했던 점이나 개선 아이디어를 나눠 주신 분들 모두 감사합니다.

프로젝트가 도움이 됐다며 개인적으로 메일을 보내 주신 분들, 프로젝트에 적극적으로 기여하고 싶다고 말씀해 주신 분들, 또 저를 좋게 봐 주시고 여러 경로로 연락해 주신 분들께도 감사드립니다.

최근에는 크롬 확장 프로그램을 개발하다 부딪히는 문제들을 함께 이야기하고, 서로 팁과 노하우를 나누며 같이 성장할 수 있는 디스코드 채널이 있으면 좋겠다는 요청이 있었습니다.
그래서 편하게 이야기 나누고 각자 알고 있는 것과 경험한 것을 공유할 수 있도록 [디스코드 채널](https://discord.gg/EPrEF2us)을 만들었습니다.

이 채널이 많은 분이 서로의 문제를 해결해 주고 각자의 노하우를 나누며 함께 성장하는 커뮤니티가 되면 좋겠습니다.

## 그동안 배운 것들

이 오픈소스 프로젝트를 시작하고 지금까지 운영하면서 참 많은 것을 배웠습니다.

오픈소스 프로젝트를 운영하는 법뿐만 아니라 회사 일에도 도움이 되는 기술적인 것들을 많이 배웠습니다. 이 프로젝트 덕분에 새로운 기술을 배울 동기도 생겼고, 업무와 관련해서 협업 제안도 많이 받았습니다.

그래도 가장 보람 있었던 건 이 프로젝트를 통해 많은 분과 이야기를 나누고, 서로 도움을 주고받으며 함께 성장할 수 있었다는 점입니다. 앞으로도 지치지 않고 조금씩 프로젝트를 발전시켜 나가려고 합니다.

이 프로젝트를 응원하고 기여해 주시는 모든 분께 감사드립니다. 🙏
