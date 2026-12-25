import type { Lang } from "@/utils/i18n";

export function getAbout(lang: Lang) {
	const text = (en: string, ko: string) => (lang === "ko" ? ko : en);
	const creatrip = text("Creatrip", "크리에이트립");
	const frontendEngineer = text("Frontend Engineer", "프론트엔드 엔지니어");

	const introduction = [
		text("Hi, I'm Jonghak Seo (Jong).", "안녕하세요. 서종학입니다."),
		text(
			"I'm a software engineer and engineering manager based in Seoul.",
			"서울에서 개발자이자 엔지니어링 매니저로 일하고 있습니다.",
		),
		text(
			"I started my career building products. Over time, I became equally interested in building the environments in which great products are made.",
			"제 커리어는 맡은 기능과 제품을 잘 만드는 것에서 시작했습니다. 그러다 점점 팀이 일하는 방식에도 눈이 가기 시작했습니다.",
		),
		text(
			"At Creatrip, I grew from a frontend engineer into an engineering manager, working across engineering, product, and business teams. I built internal AI platforms, helped reshape engineering roles, and turned repetitive work into tools and systems that others could use independently.",
			"크리에이트립에서는 프론트엔드 개발자로 시작해 나중엔 개발팀을 맡았습니다. 개발자 한 명이 기능 하나를 프론트엔드부터 백엔드까지 맡을 수 있도록 팀원들과 함께 일하는 방식을 바꿨습니다. 사업팀 동료들이 매번 개발팀에 부탁하지 않고도 필요한 일을 직접 처리할 수 있도록 사내 AI 플랫폼도 만들었습니다.",
		),
		text(
			"I enjoy finding bottlenecks and figuring out where a small change can make a lasting difference. Sometimes that means writing code. Sometimes it means teaching, changing a process, or rethinking how a team works.",
			"팀에서 같은 일을 반복하다 보면 ‘이거 한 번만 해도 되게 만들 수 없을까?’ 하는 생각이 듭니다. 그럴 때 필요한 도구를 직접 만드는 걸 좋아합니다. 때로는 동료에게 방법을 알려 주거나 일의 순서를 바꾸는 것도 선호합니다.",
		),
		text(
			"These days, I'm particularly interested in how AI changes the way people and organizations work.",
			"요즘은 AI를 쓰면서 저와 동료들이 일하는 방식이 어떻게 달라지는지에 관심이 많습니다.",
		),
		text(
			"Ultimately, I want to build teams and systems that work well even when I'm not in the room.",
			"제가 없어도 일이 잘 돌아가는 팀을 만드는 게 목표입니다.",
		),
	];

	const experience = [
		{
			company: creatrip,
			href: `https://www.creatrip.com/${lang}`,
			roles: [
				{
					title: text("Engineering Manager", "엔지니어링 매니저"),
					period: "2026.01 – 2026.12",
					desc: text(
						"Helped engineers take ownership of features across the stack and built AI tools that business teams could use independently.",
						"엔지니어가 프론트엔드부터 백엔드까지 기능 하나를 온전히 책임질 수 있도록 돕고, 사업팀이 직접 쓸 수 있는 AI 도구를 만들었습니다.",
					),
				},
				{
					title: text("Engineering Team Lead", "개발팀장"),
					period: "2025.06 – 2025.12",
					desc: text(
						"Led hiring and onboarding, introduced AI-assisted code reviews, and prepared the team for a shift to product engineering.",
						"채용과 신규 입사자 온보딩을 맡고, 코드 리뷰에 AI를 도입했습니다. 팀원들과 함께 프로덕트 엔지니어링을 도입할 준비도 했습니다.",
					),
				},
				{
					title: text("Frontend Lead", "프론트엔드 리드"),
					period: "2023.12 – 2025.06",
					desc: text(
						"Worked on frontend architecture, team productivity, performance, and developer experience improvements.",
						"프론트엔드 구조를 다듬고 웹 성능을 개선했습니다. 팀원들이 개발하면서 겪는 불편을 줄이는 작업도 맡았습니다.",
					),
				},
				{
					title: frontendEngineer,
					period: "2021.12 – 2023.12",
					desc: text(
						"Built and improved user-facing reservation/purchase flows and internal admin experiences.",
						"고객이 예약하고 결제하는 화면과 사내 관리 도구를 만들고 다듬었습니다.",
					),
				},
			],
		},
		{
			company: "Casemark AI",
			href: "https://www.casemark.ai/",
			note: text("Part-time", "파트타임"),
			roles: [
				{
					title: text("Chrome Extension Consultant", "크롬 확장 프로그램 기술 컨설턴트"),
					period: "2023.05 – 2023.11",
					desc: text(
						"Contributed to browser-extension product development and technical direction.",
						"브라우저 확장 프로그램 개발에 참여하고 기술 방향을 함께 정했습니다.",
					),
				},
			],
		},
		{
			company: "Slogup",
			href: "https://slogup.com/",
			roles: [
				{
					title: frontendEngineer,
					period: "2019.09 – 2021.12",
					desc: text(
						"Developed web products and admin pages, including projects for enterprise clients.",
						"기업 고객을 위한 프로젝트를 비롯해 여러 웹 서비스와 관리 페이지를 개발했습니다.",
					),
				},
			],
		},
	];

	const selectedWork = [
		{
			title: text("Internal AI Workspace", "사내 AI 워크스페이스"),
			badge: creatrip,
			desc: text(
				"Designed and built an internal AI workspace used across teams, integrating daily tools like Slack, Gmail, Calendar, GA4, Jira, Notion, and more through natural language workflows.",
				"여러 팀이 함께 쓰는 사내 AI 플랫폼을 설계하고 개발했습니다. Slack, Gmail, Google Calendar, GA4, Jira, Notion을 연동해 채팅으로 필요한 작업을 요청할 수 있게 했습니다.",
			),
		},
		{
			title: text("AI Code Review Workflow", "AI를 활용한 코드 리뷰"),
			badge: "RAG",
			desc: text(
				"Experimented with RAG-based review context and helped evolve team review workflows with AI support.",
				"팀의 코드 리뷰에 AI를 도입하면서, 리뷰에 참고할 자료를 RAG로 찾아 AI에 전달하는 방식을 실험했습니다.",
			),
		},
		{
			title: text("Product & Performance Engineering", "결제 안정화와 프론트엔드 성능 개선"),
			badge: "Core Web Vitals",
			desc: text(
				"Worked on payment reliability and frontend performance improvements, including Core Web Vitals optimization and large-scale state/styling migrations.",
				"결제 안정성을 높이고 Core Web Vitals를 개선했습니다. 상태 관리와 스타일링 방식도 대규모로 전환했습니다.",
			),
		},
	];

	const openSource = [
		{
			title: "Picky",
			href: text("https://picky.day/", "https://picky.day/ko/"),
			badge: "macOS",
			desc: text(
				"A Mac AI app for asking about what is on your screen. Ask by voice or text, read the answer next to what you need to click, and hand off longer work.",
				"보고 있는 화면에서 바로 묻는 Mac AI 앱입니다. 말이나 글로 물으면 눌러야 할 곳 옆에서 답을 보여 주고, 시간이 걸리는 일은 따로 맡길 수 있습니다.",
			),
		},
		{
			title: "chrome-extension-boilerplate-react-vite",
			href: "https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite",
			badge: "★ 4.9k+",
			desc: text(
				"Boilerplate for Chrome Extension with React and Vite. Features custom HMR via wss. Maintained over several years.",
				"React와 Vite로 크롬 확장 프로그램을 만들 수 있는 보일러플레이트입니다. wss 기반 HMR을 직접 구현했고 여러 해 동안 유지보수해 왔습니다.",
			),
		},
		{
			title: "React Code Finder",
			href: `https://chromewebstore.google.com/detail/react-code-finder/bbidpgoneibefablhfcnaennjkfbflmk?hl=${lang}`,
			badge: text("650+ users", "사용자 650명 이상"),
			desc: text(
				"Chrome extension for finding React components in the browser.",
				"브라우저에서 React 컴포넌트를 찾는 크롬 확장 프로그램입니다.",
			),
		},
		{
			title: "DragGPT",
			href: `https://chromewebstore.google.com/detail/akgdgnhlglhelinkmnmiakgccdkghjbh?hl=${lang}`,
			badge: text("230+ users · ★ 50", "사용자 230명 이상 · ★ 50"),
			desc: text(
				"Chrome extension for using ChatGPT API via dragging.",
				"드래그로 ChatGPT API를 사용할 수 있는 크롬 확장 프로그램입니다.",
			),
		},
	];

	return { introduction, experience, selectedWork, openSource };
}
