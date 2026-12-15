---
title: "My 2025 Year in Review (Very Late, Again)"
description: "My sixth year as a developer: building our AI platform, leading the team, switching to product engineering and getting married."
publishDate: "2026-03-01"
tags: ["회고"]
lang: "en"
translationQuality: "draft"
---

I opened up the blog to write something for the first time in a while. My third most recent post was “Building an Internal AI Chatbot Service.” The fourth? My 2024 year in review. Wow, it really has been a while.

Lately, ideas for posts keep flitting through my head, but I never seem to make time to actually write them. And when I look back, it’s the things I wrote down that I still have…

Anyway, here’s my look back at 2025. Very late, again.

## Building our AI Platform

Just like in 2024, I can’t talk about 2025 without talking about AI. This was the year I went from using AI myself to designing and building a platform and workflows so the whole company could use it.

I poured a lot of energy into our internal AI Platform early in the year. Nobody asked me to build it, and the company didn’t set aside any resources for it. I sank my evenings and weekends into it. I’d give myself some credit for helping people get more comfortable with AI, cutting subscription costs, and making it easier to see what data we had in-house. But honestly, I got more out of it than anyone.

The AI Platform is now the hub where every department (product planning, CX, marketing, engineering) can use LLMs from either Slack or the web. We run our own MCP server, so it’s easy to get at all the tools we use at work, including Jira, Google, Slack, Notion, and Figma.

![](../2025-retrospective/img1.png)

I built an AI extension for Zendesk. After that, the CX team scrapped its hiring plans.

I learned so, so much along the way. What makes building applications around LLMs tricky, how to design tools, how to evaluate and verify the behavior of a model that won’t necessarily give you the same answer twice, just how hard that last part is…

By May (around the time Claude Code 1.0 came out), I’d put together a setup where I could get the data I wanted with a high degree of accuracy. It ran on DataAgent, which used a ReasoningLoop I’d built myself. DataAgent is essentially a subagent on the AI Platform with a BigQuery tool at its disposal. These days we have a handful of specialized agents running happily on the platform, including GitHub, DataAgent, and BrowserAgent.

Writing this brings back memories of the hours I spent building (and endlessly tinkering with) the browser agent. The AI Platform runs on AWS, and the browser agent uses headless Chromium, so between bot detection and everything else, there was a lot it just couldn’t get to. I remember cobbling together all sorts of hacks to get around that. These days the trend is to use your local browser profile as is, which pretty much makes bot detection a nonissue. Different times…

In December, someone broke into the platform. They exploited an RSC vulnerability to plant cryptomining code. Once we’d dealt with the incident, we rotated the values of any environment variables that might have been exposed. It was quite a shock to see a system I’d built myself get compromised. I beat myself up over it quite a bit, too. I did manage to pull myself together pretty quickly, and I learned the hard way not to sit on security patches.

## Leading the team: What does it mean to be an engineer in the age of AI?

I’d had a lot of help from AI while building the platform (though I did handle the important bits, like the prompts, controlling which tools the model could see, and designing the loop). Somewhere along the way, I started feeling like I couldn’t keep what I’d learned to myself. I got into a lot of conversations about where the engineering team should be headed and found myself with quite a bit to say. It started to feel natural that I should take the lead.

At the time, I thought it was pretty clear where every engineer on our team should be headed, not just the frontend folks. From what I’d seen, it seemed obvious to me that by the following year, developers wouldn’t be writing code anymore. I even thought we’d barely be reading it. There are all sorts of things that give an engineer an edge on the job, but it’s hard to deny that a big one has been the ability to turn requirements into code.

I thought engineers would gravitate toward two extremes. At one end, developers with the extraordinary focus and depth of thought it takes to solve problems deep in the stack that don’t fit any of the patterns LLMs already know. At the other, engineers who think in terms of the product.

<a href="https://blog.pragmaticengineer.com/the-product-minded-engineer/" target="_blank" rel="noopener noreferrer" class="not-prose my-4 flex items-center gap-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors no-underline">
  <img src="/images/2025-retrospective/img2.jpg" alt="The Product-Minded Software Engineer" class="h-20 w-32 flex-shrink-0 rounded object-cover" loading="lazy" decoding="async" />
  <div class="min-w-0 flex-1">
    <p class="truncate font-semibold text-zinc-900 dark:text-zinc-100 text-sm">The Product-Minded Software Engineer</p>
    <p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">blog.pragmaticengineer.com</p>
  </div>
</a>

Naturally, I leaned toward the latter. The way I saw it, in the first camp you’d be competing with LLMs. In the second, at least you’d still be competing with people. That perspective came up a lot in the conversations I was having back then.

<a href="https://www.linkedin.com/posts/jong-hak-seo-9142ba200_activity-7290005899765116928-Z5PA" target="_blank" rel="noopener noreferrer" class="not-prose my-4 flex items-center gap-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors no-underline">
  <img src="/images/2025-retrospective/img3.jpg" alt="I’ve had a lot on my mind lately… (LinkedIn)" class="h-20 w-32 flex-shrink-0 rounded object-cover" loading="lazy" decoding="async" />
  <div class="min-w-0 flex-1">
    <p class="truncate font-semibold text-zinc-900 dark:text-zinc-100 text-sm">I’ve had a lot on my mind lately… (LinkedIn)</p>
    <p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">linkedin.com</p>
  </div>
</a>

## Hiring and rebuilding the team

We tried something that felt pretty radical at the time for our take-home assignment: we encouraged candidates to make liberal use of AI and asked them to submit their prompts along with their work. It went really well. What we ultimately want to know about a potential teammate is how they think as they work, and it was all right there in the prompts. Come to think of it, you could even get a sense of their technical ability and the standards they held themselves to.

<a href="https://www.linkedin.com/posts/jong-hak-seo-9142ba200_activity-7253738023455531008-iSt5" target="_blank" rel="noopener noreferrer" class="not-prose my-4 flex items-center gap-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors no-underline">
  <img src="/images/2025-retrospective/img4.png" alt="A little sneak peek (?) at Creatrip’s frontend take-home assignment (LinkedIn)" class="h-20 w-32 flex-shrink-0 rounded object-cover" loading="lazy" decoding="async" />
  <div class="min-w-0 flex-1">
    <p class="truncate font-semibold text-zinc-900 dark:text-zinc-100 text-sm">A little sneak peek (?) at Creatrip’s frontend take-home assignment (LinkedIn)</p>
    <p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">linkedin.com</p>
  </div>
</a>

Looking back, I’m still so glad it helped us hire some terrific frontend engineers who were ready for this new way of working.

I kept asking the developers to spend more time using the product and to go talk to other teams and seek out bottlenecks. It’s embarrassing to admit, but our product team barely did any dogfooding. In the four years I’d been there, hardly anyone on the team had gone through the whole cycle of browsing, booking, paying, and leaving a review… I guess the fact that we were building a platform for international travelers visiting Korea gave us a pretty convenient excuse.

Anyway, now that I had a bit more of a say as engineering lead, I got the developers together to dogfood our product. We came away with a list of proposed improvements we could put a number on, but to me the experience itself mattered more. You get a feel for how people use what you’re building, what problems it solves, and where it’s a pain to use. That’s the kind of intuition I thought engineers would need in this new era.

Meanwhile, in the hope of making hiring a little less painful next time around, I put some effort into getting the engineering team’s name out there. As part of that, we pooled the team’s Q3 and Q4 budgets and, with a lot of work from a few of our engineers, put on a developer meetup called Dev Talk.

<a href="https://event-us.kr/creatripdev/event/113880" target="_blank" rel="noopener noreferrer" class="not-prose my-4 flex items-center gap-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors no-underline">
  <img src="/images/2025-retrospective/img5.png" alt="Creatrip Dev Talk - EventUs" class="h-20 w-32 flex-shrink-0 rounded object-cover" loading="lazy" decoding="async" />
  <div class="min-w-0 flex-1">
    <p class="truncate font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Creatrip Dev Talk - EventUs</p>
    <p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">event-us.kr</p>
  </div>
</a>

We saw a small uptick in applications afterward, and more people knew about Creatrip’s engineering team. But it took a lot more out of us than I’d expected for those results… I’m not sure we’ll do another one.

## The shift to product engineering

In the second half of the year, I started thinking through how we might make the switch to product engineering as a team. No matter how much more productive we got with AI, I kept seeing the back-and-forth between backend and frontend become the bottleneck. If AI could already do what felt like 90% of my job as a fifth-year frontend developer, did it really make sense to devote all my time to the other 10%? What if we put our energy into building systems to cover that last 10% and let any engineer build a feature end to end, regardless of their job title? Or, taking it a step further, wouldn’t we get even more leverage out of building and maintaining a system that let every PM implement features themselves?

I couldn’t shake those questions, so I got to work.

Whenever I came across an unwritten convention in the product repo, I turned it into an ESLint rule to enforce it. For things that were hard to catch with a rule, I wrote up guidelines and set things up so they could be pulled in as needed. Looking back, I added over 30 custom ESLint rules in a single year. Reading some recent posts, I get the feeling that people who go through similar things end up drawing similar conclusions.

<a href="https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents" target="_blank" rel="noopener noreferrer" class="not-prose my-4 flex items-center gap-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors no-underline">
  <img src="/images/2025-retrospective/img6.png" alt="Effective harnesses for long-running agents" class="h-20 w-32 flex-shrink-0 rounded object-cover" loading="lazy" decoding="async" />
  <div class="min-w-0 flex-1">
    <p class="truncate font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Effective harnesses for long-running agents</p>
    <p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">anthropic.com</p>
  </div>
</a>

<a href="https://openai.com/index/harness-engineering/" target="_blank" rel="noopener noreferrer" class="not-prose my-4 flex items-center gap-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors no-underline">
  <img src="/images/2025-retrospective/img7.png" alt="Harness engineering: leveraging Codex in an agent-first world" class="h-20 w-32 flex-shrink-0 rounded object-cover" loading="lazy" decoding="async" />
  <div class="min-w-0 flex-1">
    <p class="truncate font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Harness engineering: leveraging Codex in an agent-first world</p>
    <p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">openai.com</p>
  </div>
</a>

We also started holding weekly seminars so engineers could quickly get up to speed on unfamiliar technologies outside their specialty and learn to steer AI or audit its work. We’re still doing them.

## I still love code, though

For all that, I’m still the individual contributor on our product team with the most commits and PRs. Partly it’s that I need to stay in practice solving problems myself if I want to keep my sense of where to take the team. But I also just enjoy the work.

![](../2025-retrospective/img8.png)

An AI productivity boost?

I had a few big projects this year, too. It took ten months, but we finished migrating the entire company from styled-components to Tailwind CSS, even building an AI automation pipeline along the way. We also broke a brand-new service, Maps, into phases and shipped it in a month and a half.

Three years ago, I got a thrill out of using what I’d learned from reading the React source to crack a tricky bug nobody else on the team could get a handle on. I could explain exactly what got called when across the different render phases. Two years ago, I stared at Chrome DevTools until my eyes hurt and got our Core Web Vitals score, one of our frontend key results, up to 90%. That was a thrill, too. Last year, it was building the AI Platform, automating the workflows I wanted, and watching my coworkers use the things I’d built: meeting notes, projects, a marketplace, skills, dedicated extensions, and more. Lately I’ve been using a version of the pi agent that I customized to get as much done as possible based on an analysis of my entire LLM usage history. I give it a single prompt, dozens of agents start puttering away, and out comes work about as good as what I’d have done myself. There’s that thrill again.

I had plenty of fairly routine tasks assigned to me at work, too. I had fun with most of those, if not all of them. It was a bit like clearing quests in a game.

## Where I stand on the age of AI

Something occurred to me on my way to work the other day.

Personally, I’m not all that worried about the age of AI. I’m someone who enjoys using software to solve just about any problem. Even if we enter the golden age of doing everything with one click and AI takes care of it all, I’ll be having fun figuring out things like “How do I string together all these AIs that can do everything to get the best possible result?” or “How could I design an agent workflow that gets me the same result with a cheaper model?”

Even if we get universal basic income someday and everyone gets paid the same amount (even for doing nothing), I’ll probably still be tinkering away at one problem or another for the fun of it.

## Oh, and I got married

On June 6 at 6 p.m. (666), we had a very special, very fun wedding. The groom walked in carrying a wizard’s staff, the bride wielding a sword in each hand…

<a href="https://dasom-jonghak.wedding/" target="_blank" rel="noopener noreferrer" class="not-prose my-4 flex items-center gap-4 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors no-underline">
  <img src="/images/2025-retrospective/img9.png" alt="You’re invited to Dasom and Jonghak’s wedding 💍" class="h-20 w-32 flex-shrink-0 rounded object-cover" loading="lazy" decoding="async" />
  <div class="min-w-0 flex-1">
    <p class="truncate font-semibold text-zinc-900 dark:text-zinc-100 text-sm">You’re invited to Dasom and Jonghak’s wedding 💍</p>
    <p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">dasom-jonghak.wedding</p>
  </div>
</a>

We spent about two weeks in Mongolia on our honeymoon. For a nature lover like me, it was an absolute joy. And I was happy I could still code, even in a car speeding across a plateau 2,000 meters above sea level.

![](../2025-retrospective/img10.jpg)

Before we headed to Lake Khövsgöl
