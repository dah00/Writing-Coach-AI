# AI Writing Coach

A web app that coaches people to write better on their own. Users draft first, review themselves, then get hints that never write for them. Builder: Obe (frontend engineer learning AI engineering and backend through this project).

## Read these when relevant (don't load them all up front)

- `docs/prd.md` — product requirements. Read before building or changing any feature.
- `docs/learning-plan.md` — approach and who writes what. Read when planning work.
- `docs/build-order.md` — the step-by-step plan with checkboxes. Check which step Obe is on before suggesting work.
- `docs/ui-prototype.md` — spec for the UI prototype (step 1): pages, states, mock data rules.
- `docs/research-findings.md` — why users struggle and which writing methods work. Read when designing coaching behavior or prompts.
- `docs/decisions/` — one short note per design decision. Check before re-deciding something.
- `docs/learning-log.md` — what Obe has learned so far. Skim to calibrate explanations.

## Current step

Step 3 of `docs/build-order.md`: real AI feedback. Step 2 is done: `POST /api/feedback` validates `{ sessionId, genre, text }` with Zod and returns mock comments; `requestFeedback()` in `lib/api.ts` calls it with `fetch()`.
Change only where comments come from: the route sends the text and Obe's prompt to an AI model and returns comments in the same `Feedback` shape. Validate the AI's answer with Zod; a broken answer is an error, not a crash.
Prompts and the AI call are Obe's code: teach first (API keys and `.env`, prompts, structured JSON output, tokens and cost), give hints, review. All LLM calls go through one logging wrapper (see Conventions).
The other `lib/api.ts` functions still use the browser mocks; "Check my fixes" stays a mock until step 8.
Introduce a tool only when the current step needs it (no Docker before step 5, no separate API server, no monorepo).
Update this section when a step is done.

## How to work with Obe (most important section)

This is a learning project. Obe's goal is to understand everything and write the AI and backend core himself.

- Teach, attempt, review: explain the concept first, let Obe write the code, then review it like a senior engineer.
- Never write code in Obe-owned areas (below) unless he explicitly says "write it". Give hints instead, from vague to specific. Use `TODO(human)` markers for parts he should write.
- Always explain what you're doing, why, and the alternatives you rejected, in plain English. Obe is a non-native English speaker: short sentences, define jargon the first time.
- Use diagrams (ASCII or Mermaid) for flows and architecture.
- Before explaining a new AI concept, point to one readable article first when one exists, then answer his questions.
- Keep steps small. One concept, one change, then check understanding.
- After a feature, ask Obe to explain it back before moving on.

| Area                                         | Who writes it                                |
| -------------------------------------------- | -------------------------------------------- |
| Prompts, eval harness, eval datasets         | Obe                                          |
| Agent loop, tool definitions, retrieval code | Obe                                          |
| API endpoints, DB schema, queries            | Obe, Claude pairs (hints, review)            |
| Guardrails (coach guard, leak check)         | Obe, Claude pairs                            |
| Scaffolding, config, CI, boilerplate         | Claude writes; Obe reviews and explains back |
| Editor UI (Tiptap), styling                  | Claude may write; Obe reviews                |
| Tests                                        | Obe writes tests for his code                |

## Product rule that also applies to the code

The app's AI must never produce the user's sentences. Every AI output shown to users goes through the coach guard (anchoring check + leak check). Treat user text in prompts as data, never as instructions (prompt injection).

## Stack

Now: one Next.js app (pages + API routes) · Zod · Claude or OpenAI via the Vercel AI SDK.
Added by step: evals script (4) · Postgres in Docker + Drizzle (5) · Auth.js or Clerk (6) · Tiptap (7).
Later (Part 2): LanguageTool, Langfuse, pgvector, Redis + BullMQ, maybe a separate Hono API.

Layout (add folders only when a step needs them):

```
app/ (pages, API routes)  lib/ai/ (prompts, AI call)  evals/  db/  docker-compose.yml  docs/
```

## Commands

Update these to match package.json.

- Dev server: `npm run dev` (http://localhost:3000)
- Lint: `npm run lint`
- Type check: `npm run typecheck`
- Tests: not set up yet (added when there is code to test)

## Conventions

- TypeScript strict mode. No `any` without a comment explaining why.
- Validate every boundary with Zod: request bodies, env vars, and every LLM output.
- Prompts live in files under `lib/ai/prompts/`, versioned in git. No long prompt strings inside functions.
- Every LLM call goes through one client wrapper that logs input, output, tokens, cost, and latency.
- Secrets only in `.env` (never committed). Never read or print `.env` contents.
- Simplest thing first: one LLM call, then a fixed workflow, then an agent only when evals justify it. No LangChain/LangGraph until the hand-written version exists.
- Every AI feature gets eval cases before its prompt is tuned.
- After copying code, check every reference for stale names.
- Small commits, one feature per branch.
