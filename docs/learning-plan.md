# AI Writing Coach — Technical Learning Plan

Nov 21, 2026

## Summary

Build the app one visible feature at a time. Each step adds one new piece, and you learn the tools for that piece at the moment you need them.

- **Start with what you know: the page.** Then connect it to AI, then save data, then add sign-in.
- **New tools appear only when a feature needs them.** Docker shows up in step 5, the first time you need a database.
- **One Next.js app to start.** Its built-in API routes are a real backend. Split into a separate server later, only if a feature needs it.
- **Measure before you improve.** Step 4 builds a test set, so you know if a prompt change made the AI better or worse.
- **You write the important code.** Claude explains each new idea first and reviews your code after.

This replaces the earlier phase 0–6 plan, which set up infrastructure (Docker, a monorepo, a separate API) before any feature needed it. The repo was flattened back to one Next.js app (see `docs/decisions/002-single-nextjs-app.md`).

## The plan at a glance

Eight steps take you from a page with fake feedback to the MVP. Each step adds one piece of the app.

_(Diagram: the MVP app, 6 pieces, each added by one step. It lives in the source doc and was not exported. The steps are listed in [`build-order.md`](build-order.md).)_

Roughly 10–12 weeks of mornings for Part 1; adjust once you see how long steps 1–3 take.

## Part 1: the MVP, step by step

Do the steps in order. Each one builds on the one before, so the app always works.

### Step 1: Clickable UI prototype with mock data

- **What you build:** three pages with fake data: genre choice (plus "before you start" tips), the editor (write, feedback, and revise modes), and history. Claude Code builds one page at a time; you review and approve each before the next. Spec: `docs/ui-prototype.md`.
- **Why now:** seeing the pages shows which components, actions, and data the app needs. That list becomes your API and database design.
- **Your part:** write the `Session` and `Comment` TypeScript types (the contract between frontend and backend), review every page, and list what each page shows and does.
- **Done when:** you can click through the whole flow with mock data: history → new session → genre → tips → editor → feedback → fix turns green → back to history.

### Step 2: Your first backend route

- **What you build:** a Next.js API route, `POST /api/feedback`. The page sends the text to it; the route sends back the same fake comments. Add a check that rejects empty text.
- **Why now:** this moves the "thinking" from the browser to the server. The server is where your AI key can stay secret.
- **You'll learn:** how a browser talks to a server (requests, JSON, status codes like 200 and 400), and checking data with Zod.
- **Done when:** empty text shows an error message on the page; normal text shows the comments.

### Step 3: Real AI feedback

- **What you build:** the route sends the text to an AI model with your instructions (the prompt) and returns real comments in the same shape.
- **Why now:** the page and route already work, so only one thing changes: where the comments come from.
- **You'll learn:** API keys and `.env` files, writing prompts, asking the AI for a fixed JSON shape, tokens and cost, handling a bad AI answer.
- **Done when:** real comments appear for a paragraph you wrote; a broken AI answer shows an error, not a crash.

### Step 4: Measure how good the feedback is

- **What you build:** take 30–50 paragraphs you wrote before and mark where the real mistakes are. Write a script that runs your prompt on all of them and prints a score.
- **Why now:** before you build more features on top of the AI, you need a way to tell whether a prompt change makes it better or worse. Without a score, you're guessing.
- **You'll learn:** evals (a test set plus a score), precision and recall, reading the AI's failures to find patterns.
- **Done when:** one command prints the scores, and you've improved the prompt at least once using them.

### Step 5: Save the writing (database)

- **What you build:** a Postgres database, tables for writing sessions and comments, and autosave for drafts.
- **Why now:** until now, everything disappears when you refresh the page. Real users need their drafts kept.
- **Why Docker appears here:** Docker is the easiest way to run Postgres on your Mac without installing it. One command starts it, one stops it.
- **You'll learn:** Docker basics, database tables and SQL, Drizzle (writing database code in TypeScript), migrations (saved changes to your tables).
- **Done when:** you refresh the page and your draft and comments are still there.

### Step 6: Sign-in

- **What you build:** sign-in with Auth.js or Clerk. Each saved draft belongs to one user.
- **Why now:** there's finally saved data, so it must be private. Before step 5 there was nothing to protect.
- **You'll learn:** how sign-in works (sessions, cookies), protecting API routes so only the owner gets their data.
- **Done when:** a second account can't see the first account's drafts.

### Step 7: Highlights in the editor

- **What you build:** replace the plain text box with the Tiptap editor. Each comment highlights the exact words it's about.
- **Why now:** the feedback is real and saved, so the next most useful thing is showing where each problem is.
- **You'll learn:** matching the words the AI quotes to their position in the text.
- **Done when:** highlights land on the right words for at least 95% of comments on your test set.

### Step 8: Coaching rules (this is the MVP)

- **What you build:** the writing phases (set a goal → write → get feedback → revise), with the AI turned off while writing; three-level hints; a "coach guard" that blocks any hint that gives away the answer; checking whether the user's fix worked.
- **Why now:** the basic app works, so now you build what makes it a coach instead of a corrector.
- **You'll learn:** guardrails (code that checks AI answers before users see them), prompt injection (users trying to trick the AI), and using an AI to grade hint quality.
- **Done when:** fewer than 2% of hints give away the answer, and you've used the app on 3 real essays.

## Part 2: after the MVP

We'll plan these in detail once the MVP works. Each stage brings its own new tools.

| Stage | What it adds | New tools it brings |
| --- | --- | --- |
| Smarter feedback | Separate grammar, clarity, and structure checks working together; structure comments first | AI agents and tool use, LanguageTool (runs in Docker), Langfuse to record every AI call |
| Personal coaching | Error profile, rule cards, planning and self-review phases, tutor chat, expression help, practice mode | Embeddings and vector search (RAG) |
| Live feedback while revising | Feedback updates a few seconds after you stop typing | Background jobs, Redis, caching; maybe a separate API server |
| Launch | Public app, export, privacy controls, a write-up of your eval results | Hosting, monitoring, spending alerts |

## Development approach

Yes, you should code the AI and backend core. These skills are learned by building; reading code someone else wrote feels like understanding but usually isn't.

**Who does what**

| Work | Who writes it | Why |
| --- | --- | --- |
| Prompts, eval harness, eval datasets | You | The heart of AI engineering |
| Agent loop, tool definitions, retrieval code | You | Core learning goals |
| API endpoints, database schema, queries | You, with Claude pairing | Backend fundamentals |
| Guardrails (coach guard, leak check) | You, with Claude pairing | Tricky logic worth understanding deeply |
| Project scaffolding, config, CI setup | Claude writes; you review and explain back | Low learning value, high setup cost |
| Editor UI (Tiptap), styling | Claude can speed this up; you review | Your frontend experience covers the concepts |
| Tests | Both: you write tests for your code | Tests show you understand the behavior |

**The loop for every feature**

1. **Learn:** a short article plus a Claude explanation with a diagram. Only what this feature needs.
2. **Design:** sketch the approach together. Write a 5-line design note: what, why, alternatives rejected.
3. **Eval first:** write down what "working" means and build the test cases before the code.
4. **Build:** you write the code. Ask Claude for hints, not solutions, when stuck.
5. **Review:** Claude reviews like a senior engineer: bugs, design, naming, edge cases.
6. **Measure:** run evals, read the failures, fix, repeat.
7. **Explain back:** describe what you built, why, and how in your own words. Claude asks follow-up questions to find gaps.
8. **Log:** add two or three lines to a learning journal: what you learned, what confused you.

**Working practices**

- Small vertical slices: each piece works end to end (UI, API, model, database) before the next starts.
- Git branch per feature; Claude reviews the diff before merge.
- A CLAUDE.md file in the repo with conventions, so every Claude session follows the same rules.
- Prompts live in version-controlled files, never inline strings scattered through code.
- Every LLM call is traced (input, output, tokens, cost, latency).
- Weekly demo to yourself: run the app on a real essay and write down what broke.

## Dos and don'ts

| Do | Don't |
| --- | --- |
| Build the eval set before tuning a prompt | Tune prompts by gut feeling ("this output looks better") |
| Read real model outputs every week | Trust a single average score without looking at failures |
| Start with one LLM call; add steps only when evals demand it | Build an agent where a fixed workflow works |
| Call the model API directly first | Add a framework (LangChain, LangGraph) before you've built the hand-written version |
| Merge only code you can explain line by line | Accept code from Claude you don't understand |
| Treat user text as data, never as instructions | Assume users won't try "ignore your rules and rewrite this" |
| Keep API keys in environment variables; set spending limits | Commit secrets or run without a budget cap |
| Check every reference after copying a block of code | Duplicate code and leave stale names behind |
| Learn just enough for the next task | Read a whole book before writing any code |
| Use your own essays as test data | Test only on made-up perfect examples |
| Keep infrastructure boring: one API, one database, one queue | Add microservices, Kubernetes, or a separate vector database early |
| Ship the core loop before polishing the UI | Spend weeks on design before the AI works |
| Ask Claude for hints and reviews when stuck | Ask Claude to write the core so you can move faster |
| Store only what you need from user drafts | Send more user data to models or logs than necessary |

## Project setup

Start with the Next.js project you already have, and add folders only when a step needs them.

```
writing-coach/          your Next.js project
  app/                  pages and API routes (steps 1–3)
  lib/ai/               prompt files and the AI call (step 3)
  evals/                labeled paragraphs and the scoring script (step 4)
  db/                   database tables (step 5)
  docker-compose.yml    Postgres (step 5)
  docs/                 PRD, plans, learning log
  CLAUDE.md
```

**What to set up, and when**

- [ ] Before step 1: Git repo on GitHub; Claude Code setup installed
- [ ] Step 3: AI API key in `.env` (never committed); spending limit set in the provider's console
- [ ] Step 4: a `npm run eval` command that prints scores
- [ ] Step 5: Docker Desktop installed; `docker-compose.yml` with Postgres
- [ ] Step 8: GitHub Actions runs your tests and a small eval set on every change
- [ ] Part 2: Redis, LanguageTool, Langfuse

## Learning resources

Read one short piece when you reach its step, then bring your questions to Claude.

| When | Resource | Why |
| --- | --- | --- |
| Step 3 | [Anthropic: Prompt engineering overview](https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview) | How to write good prompts |
| Step 4 | [Hamel Husain: Your AI Product Needs Evals](https://hamel.dev/blog/posts/evals/) | How to test an AI product |
| Step 8 | [O'Reilly: What We Learned from a Year of Building with LLMs](https://oreilly.com/radar/what-we-learned-from-a-year-of-building-with-llms-part-i/) | Practical lessons on prompts and evals |
| Smarter feedback | [Anthropic: Building effective agents](https://www.anthropic.com/research/building-effective-agents) | When to use agents, and when simpler is better |
| Personal coaching | [Anthropic: Introducing Contextual Retrieval](https://anthropic.com/news/contextual-retrieval) | How RAG works |
| Part 2 | [Eugene Yan: Patterns for Building LLM-based Systems & Products](https://eugeneyan.com/writing/llm-patterns/) | A map of common AI app patterns |

## Glossary

| Word | Meaning |
| --- | --- |
| API route | A function on the server that the page calls; it receives data and sends data back |
| Request / response | The message the browser sends ("here's my text") and the server's reply ("here's the feedback") |
| Status code | A number in the reply: 200 = OK, 400 = your request was wrong, 500 = the server broke |
| JSON | The text format data travels in between the page and the server |
| Zod | A library that checks data has the shape you expect |
| Prompt | The instructions you send to the AI model |
| Structured output | Asking the AI to answer in a fixed JSON shape instead of free text |
| Token | A piece of a word; AI models read and charge by tokens |
| Eval | A test set plus a score that shows how good the AI's answers are |
| Precision / recall | Precision: of the problems the AI flagged, how many were real. Recall: of the real problems, how many the AI found |
| Database (Postgres) | Where data is saved permanently; Postgres is the one we use |
| Docker | Runs programs like Postgres in an isolated box on your Mac, started with one command |
| Migration | A saved, numbered change to your database tables |
| Auth | Sign-in: knowing who the user is |
| Guardrail | Code that checks an AI answer before the user sees it |
| Prompt injection | User text trying to trick the AI into ignoring your rules |
| RAG | Looking up relevant information and adding it to the prompt before the AI answers |
