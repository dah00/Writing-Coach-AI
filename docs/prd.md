# AI Writing Coach — Product Requirements

Nov 17, 2026

## Overview and problem

An AI writing coach that teaches people to write better on their own: you draft first, review yourself, then get hints that never write for you. The working name is open.

**The problem.** Many people, especially non-native English speakers, spend hours on short pieces like a 2-page essay. They get little feedback, so the same mistakes repeat for years. Today's tools pull in two unhelpful directions:

- **Correctors** (Grammarly, LanguageTool) fix surface errors, but the writer learns little from a one-click fix.
- **Chatbots** (ChatGPT, Claude) will rewrite the whole piece. That's fast, but the writer's own skill never grows, and in school it may be cheating.

**The bet.** A coach that holds back the answer, remembers each writer's recurring patterns, and works on planning and structure, not only commas, will make people faster and better writers over time.

**Why this project.** It's also a learning project. The AI is the core of the product, so building it requires real evals, agents, RAG and real-time system design. The builder is user #1.

## Goals and non-goals

**Product goals**

1. Cut the time it takes to finish a short piece (essay, email, cover letter) without lowering quality.
2. Reduce each writer's recurring errors over weeks of use.
3. Make the writer do every fix themselves. The AI points, names, explains, and verifies.

**Learning goals (for the builder)**

| Skill | Where the project exercises it |
| --- | --- |
| Evals | Error-detection precision/recall, hint quality, leak rate, latency and cost budgets, regression suite in CI |
| Agentic AI | Orchestrator + specialist agents, tool use, a tutor chat, a verifier agent |
| RAG and memory | Rule-card library, personal error history, genre example paragraphs |
| System design | Incremental real-time analysis, streaming, caching, model routing, cost control |
| Frontend depth | Rich-text editor with inline, position-tracked annotations |

**Non-goals (for now)**

- Generating or rewriting text for the user, including "make it sound better" buttons
- Plagiarism or AI-text detection
- Teams, classrooms, or teacher dashboards
- Languages other than English (French is a later candidate)
- Mobile apps; the web app comes first
- Speech or spoken storytelling practice (saved for the future story platform)

## Target users

The primary user is an adult who writes regularly in English as a second language and wants to get better, not just get done.

| Persona | Situation | What they need most |
| --- | --- | --- |
| Non-native student (primary) | College essays and assignments; slow drafting; repeats the same grammar and article mistakes | Planning help, pattern tracking, explanations of rules |
| Early-career professional | Emails, reports, cover letters; worries about sounding unclear or unprofessional | Clarity and tone feedback, faster turnaround |
| Native-speaker student | Grammar is fine; structure and argument are weak | Thesis, organization, and logic feedback |

**User #1 is the builder.** He writes class essays and job materials and is a non-native speaker, so he tests every feature on real work every week. This keeps the scope honest but can bias the product toward one person; get at least 3–5 outside testers by the end of milestone 4.

## Product principles

When two features conflict, these decide.

1. **Coach, not ghostwriter.** The AI never produces the user's sentences. It points to an area, names the issue, explains the rule with a different example, and checks the fix. Every word in the final piece is the user's.
2. **Write first, AI second.** The AI stays silent during drafting. Live feedback exists, but only in the revision phase.
3. **Big picture before commas.** Feedback comes in layers: structure and argument, then paragraphs, then sentences. Polishing a paragraph that will be cut is wasted effort.
4. **Remember the writer.** Feedback adapts to each person's recurring patterns, and the app shows progress over time.
5. **Earn trust with precision.** A false alarm costs more than a missed error. When the AI isn't confident, it stays quiet or asks instead of telling.
6. **Respect the writer's voice.** Style choices that aren't errors are left alone or offered as optional, never presented as mistakes.

## User flow

MVP flow (decided Nov 25): choose a genre → "before you start" tips (outline or draft first, how the AI helps without writing for you, review your own work first) → editor (write or outline; AI off) → AI feedback → revise until fixes turn green → history. No goal-setting step at the start, to avoid friction; outlining happens inside the editor. The six-phase diagram below is the longer-term version.

_(Diagram: coaching session, 6 phases, 1 revision loop. It lives in the source doc and was not exported.)_

The writer can always step back a phase. Live feedback runs only inside Revise, so drafting stays uninterrupted.

## Features and requirements

The MVP proves the core loop: draft, get anchored hints that never rewrite, fix, and have the fix verified. Everything else builds on that.

| Feature | Requirement and acceptance criteria | Release |
| --- | --- | --- |
| Accounts and history | Sign in; list, reopen, and delete past sessions | MVP |
| Session setup | Pick a genre: essay, email, cover letter, writing assignment, journal, or other. Audience, length, and rubric are optional extras for later | MVP |
| Editor | Rich-text editor with autosave, word count, and a distraction-free focus mode | MVP |
| Phase gating | AI is off during free write; the user moves between phases explicitly and can go back | MVP |
| Sentence-level feedback | Grammar, vocabulary, and expression comments, each anchored to a text span; at least 95% land on the right span | MVP |
| Hint ladder | Three levels per comment (point, name, explain with a different example); leak rate under 2% | MVP |
| Fix verification | After the user edits a flagged span, the AI marks it resolved or still open, with a reason | MVP |
| Layered feedback | Structure and paragraph comments (thesis, organization, argument, transitions) come before sentence comments | v1 |
| Planning coach | Socratic questions help the user write their own outline; the AI never proposes a thesis | v1 |
| Self-review checklist | Built from the user's top recurring error types; completed before AI feedback unlocks | v1 |
| Error profile | Errors classified into a fixed taxonomy; counts per session and a trend view | v1 |
| Tutor chat per comment | User can ask why; answers explain and question, never rewrite | v1 |
| Live revision mode | Changed paragraphs re-analyzed within about 3 seconds after typing stops | v1 |
| Process analytics | Time per phase, pauses, and deletions, shown after each session | Later |
| Mini-lessons and drills | Short lessons and practice items generated from recurring errors | Later |
| Export | Download as .docx or PDF; copy to clipboard | Later |
| French support | Coaching for French writing, with its own rule cards and evals | Later |

**Hint ladder example.** For "She have three years of experience in marketing":

1. Point: "Check the verb in this sentence."
2. Name: "Subject-verb agreement: the verb doesn't match its subject."
3. Explain: "With he, she, or it, present-tense verbs change form: 'He walks,' 'It goes.' Which form fits here?"

The user writes the fix; the verifier confirms it.

**Expression help (v1, milestone 4).** For when the writer knows what they mean but can't find the words. It gives the ingredients, never the finished sentence.

| Tool | The user | The app returns |
| --- | --- | --- |
| Word finder | Describes a meaning in their own words | 3–5 candidate words with nuance, formality, and common word pairings |
| Usage explainer | Asks how to use a word or contrast ("however" vs. "but") | The rule and examples; then the user writes their own sentence and the AI checks it |
| Sentence frames | Picks a frame type (contrast, cause and effect, concession) | A content-free pattern such as "Although \_\_\_, \_\_\_" |
| Meaning check | Highlights their own sentence and states what they meant | An explanation of the mismatch plus a question; never a rewrite |

Requirements:

- Examples are always on a different topic from the user's draft.
- Usage explainer and meaning check unlock only after the user writes an attempt.
- The coach guard checks every help response against the draft and blocks text that could be pasted in.
- No response contains a complete sentence on the user's topic. Acceptance: leak rate under 2%, measured with the same eval as hints.
- Words the user looks up and then uses go into a personal word bank, reviewed with spaced repetition in practice mode.
- Help usage is tracked as a coaching signal (heavy reliance suggests a targeted practice set).

## AI system design

Feedback comes from a small team of specialist agents, and a deterministic guard checks every hint before it reaches the editor.

_(Diagram: feedback engine, orchestrator, 3 specialist agents, coach guard. It lives in the source doc and was not exported.)_

Only changed paragraphs travel down this path, and checked hints stream back to the editor.

**Agents.** A hand-written orchestrator loop decides which specialists run, based on genre, phase, and the writer's history. Each specialist returns Zod-typed comments: quoted span, issue type, severity, confidence, and three hint levels. Two more agents sit outside this path: a verifier that re-checks a span after the writer edits it, and a tutor that answers "why?" questions on a comment.

**RAG and memory.** About 100 rule cards, written by the builder, are retrieved by error type and embedding similarity so explanations stay correct and consistent. The writer's past errors and fixes personalize hints and the self-review checklist. Genre example paragraphs show patterns without touching the writer's text.

**Coach guard.** It fuzzy-matches each quote to a position in the document and drops comments that don't match. It compares each hint to the corrected sentence; if they're too similar, it regenerates or falls back to a lower hint level.

**Real-time pipeline.** The document is split into paragraphs and hashed, and cached results are reused. Requests wait for a pause in typing, and stale ones are cancelled. A cheap model or LanguageTool handles grammar; a stronger model handles structure.

**Data model (first pass)**

| Entity | Key fields |
| --- | --- |
| User | id, email, native language, created at |
| Session | user, genre, audience, target length, current phase, phase timestamps |
| Draft version | session, text snapshot or diff, created at |
| Comment | session, quoted span, position, issue type, severity, hint level shown, status (open, edited, checking, resolved, still open, dismissed) |
| Error event | user, session, issue type, resolved or not (feeds the error profile) |
| Rule card | title, explanation, examples, issue type, embedding |
| Eval case | input text, expected spans and types, source dataset |

## Evals and success metrics

Evals come before prompt tuning. Build the first eval set in milestone 1, and run every prompt or model change against it in CI.

**Eval datasets**

- **Personal set:** 30–50 paragraphs from the builder's old writing, labeled by hand with error spans and types. Grows every milestone.
- **Public learner corpora:** annotated grammatical-error-correction benchmarks such as BEA-2019 (W&I+LOCNESS), CoNLL-2014, and JFLEG. Check each license before use.
- **Adversarial set:** inputs that tempt the AI to rewrite ("just fix it for me," very short or broken sentences), plus correct text that should get no comments.

**Offline evals**

| Eval | How it's measured | Target |
| --- | --- | --- |
| Error detection | Precision, recall, and F0.5 against labeled spans (F0.5 weights precision, since false alarms cost trust) | Beat a LanguageTool-only baseline on F0.5 |
| Anchoring accuracy | Share of comments whose span matches the quoted text | ≥ 95% |
| Leak rate | Share of hints that contain the corrected sentence (string similarity against the fix) | < 2% |
| Hint quality | LLM judge scores specificity, correctness, actionability, and tone on a rubric; checked against about 100 human labels | Judge agrees with human labels ≥ 80% |
| False alarms on clean text | Comments per 100 words on text with no errors | Close to 0 |
| Latency | p95 time from request to the last comment, per paragraph | ≤ 3 s in live revision mode |
| Cost | Model spend per 1,000 words analyzed | Set a budget in milestone 3 |

**Product metrics (online)**

- Recurring-error rate per user, per error type, over sessions (should trend down)
- Time to finish a piece of comparable length, over weeks
- Share of comments the user resolves vs. dismisses (a high dismiss rate signals false alarms)
- Share of users who return for a second and fifth session

## Tech stack

TypeScript end to end, so frontend experience carries over while backend skills grow.

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | Next.js + React + Tiptap (ProseMirror) | Decorations and position mapping for inline hints |
| Backend | Next.js API routes first; a separate Node server (Hono) later, only if background jobs need it | One app to start keeps setup simple; still teaches real backend skills |
| Database | Postgres + pgvector, Drizzle ORM | One database for app data and embeddings |
| Jobs and cache | Redis + BullMQ | Debouncing, background analysis, cache keyed by paragraph hash |
| LLM access | Claude or OpenAI via Vercel AI SDK; Zod schemas | Streaming plus typed, structured feedback objects |
| Grammar baseline | LanguageTool, self-hosted | Deterministic tool for the grammar agent and an eval baseline |
| Evals | promptfoo or Braintrust, run in CI | Regression suite on every prompt or model change |
| Tracing | Langfuse | Per-request traces, token counts, and cost |
| Auth | Auth.js or Clerk | Fast to set up |
| Hosting | Vercel (web) + Railway or Fly (API, Redis, Postgres, LanguageTool) | Simple for a solo developer |

Write the agent loop by hand first. Add a framework like LangGraph only if the hand-written version becomes hard to maintain.

## Milestones

Six milestones, each ending on a measurable gate. Milestones 1–2 are the MVP; 3–6 build v1 and the public write-up.

_(Diagram: build roadmap, 6 milestones with exit gates. It lives in the source doc and was not exported.)_

> **Milestones vs. build steps.** This section describes scope (what each release contains). [`docs/build-order.md`](build-order.md) decides the order of work (steps 1–8). When the two disagree on timing, `build-order.md` wins. Example: the first eval set is built in build step 4.

No dates yet; set target weeks once milestone 1's pace is known. A milestone isn't done until its eval gate passes in CI.

## Risks and open questions

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Hints leak the answer | Breaks the core promise | Coach guard checks similarity to the fix and regenerates; leak-rate eval in CI |
| False alarms on correct text | Users stop trusting feedback | Optimize for F0.5; confidence threshold; clean-text eval set |
| Anchoring breaks as the user types | Comments point at the wrong words | Quote-based fuzzy matching plus ProseMirror position mapping; anchoring eval |
| LLM cost grows with live mode | Hard to keep running | Paragraph-hash cache, cheap model for grammar, per-user budget, live mode only in revision |
| Editor work eats the schedule | AI learning goals slip | Use Tiptap defaults; keep UI minimal until milestone 4 |
| Built only for one user | Product fits the builder, not others | 3–5 outside testers by milestone 4 |
| Users want the AI to just fix it | Frustration, churn | Explain the coaching model on first use; tutor chat as the escape valve |

**Open questions**

- [x] Product name
- [ ] Free for testers only, or a public demo with rate limits?
- [ ] Which public eval corpora have licenses that allow this use?
- [ ] How strict is phase gating: can a user skip self-review, and does skipping get tracked?
- [ ] Which error taxonomy to adopt or adapt (e.g., the one used by an existing learner corpus)?
- [ ] Store full drafts, or only diffs and error records, for privacy?
