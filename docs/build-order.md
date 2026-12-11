# Build order, step by step

This file decides the order of work. The "why" behind it is in `docs/learning-plan.md`; the product scope is in `docs/prd.md` (its milestones describe scope, not order). Tick steps as you finish them. Do them in order; each builds on the one before.

## Part 1: the MVP

- [x] **Step 1: Clickable UI prototype with mock data**
  - Build: genre choice + "before you start" tips, the editor (write, feedback, revise modes), history. Claude Code builds one page at a time; Obe approves each. Spec: `docs/ui-prototype.md`.
  - Why now: seeing the pages shows the components, actions, and data the app needs; that list becomes the API and database design.
  - Obe's part: write the `Session` and `Comment` types; review every page.
  - Done when: the whole flow clicks through with mock data (history → new → genre → tips → editor → feedback → fix turns green → history).

- [x] **Step 2: Your first backend route**
  - Build: Next.js API route `POST /api/feedback`; `requestFeedback()` in `lib/api.ts` calls it instead of returning mock data; the route returns fake comments; reject empty text.
  - Why now: moves the "thinking" to the server, where the AI key can stay secret.
  - Learn: requests and responses, JSON, status codes (200, 400), Zod validation.
  - Done when: empty text can't be sent from the page (the button is disabled) and the API rejects it with a 400; normal text shows comments.

- [ ] **Step 3: Real AI feedback**
  - Build: the route sends the text and your prompt to an AI model and returns real comments in the same shape.
  - Why now: page and route work, so only one thing changes: where comments come from.
  - Learn: API keys and `.env`, prompts, fixed JSON output, tokens and cost, handling bad AI answers.
  - Done when: real comments for your own paragraph; a broken AI answer shows an error, not a crash.

- [ ] **Step 4: Measure how good the feedback is**
  - Build: mark the real mistakes in 30–50 of your old paragraphs; a script runs the prompt on all of them and prints a score.
  - Why now: before building on the AI, you need to know if a change makes it better or worse.
  - Learn: evals, precision and recall, reading failures.
  - Done when: `npm run eval` prints scores, and you've improved the prompt once using them.

- [ ] **Step 5: Save the writing (database)**
  - Build: Postgres (run with Docker), tables for writing sessions and comments, draft autosave.
  - Why now: until now everything disappears on refresh.
  - Why Docker here: easiest way to run Postgres on your Mac; one command starts and stops it.
  - Learn: Docker basics, tables and SQL, Drizzle, migrations.
  - Done when: refresh the page and the draft and comments are still there.
  - Autosave edge cases to fix here (from the Page 3a review, `app/sessions/[id]/use-autosave.ts`):
    - Leaving the page within 1 s of typing drops the change: flush the pending save on unmount, and handle `beforeunload`.
    - An older save can finish after a newer one and show "Saved" (or overwrite newer text): number each save on the client; the server rejects stale writes (e.g. by `updatedAt`).
    - Save errors are hidden in feedback mode: decide "feedback only after a successful save" or "show save status in every mode".
    - Should `saveDraft` also save the current mode (write / feedback / revise)?

- [ ] **Step 6: Sign-in**
  - Build: Auth.js or Clerk; each draft belongs to one user.
  - Why now: there's saved data to protect.
  - Learn: sessions, cookies, protecting API routes.
  - Done when: a second account can't see the first account's drafts.

- [ ] **Step 7: Highlights in the editor**
  - Build: Tiptap editor; comments highlight the exact words.
  - Why now: feedback is real and saved; now show where each problem is.
  - Learn: matching the AI's quoted words to positions in the text.
  - Done when: highlights land on the right words for at least 95% of comments on your test set.

- [ ] **Step 8: Coaching rules (MVP)**
  - Build: writing phases (goal → write → feedback → revise) with AI off while writing; three-level hints; coach guard blocking hints that give away the answer; checking fixes.
  - Why now: the basic app works; now make it a coach, not a corrector.
  - Learn: guardrails, prompt injection, using an AI to grade hint quality.
  - Done when: under 2% of hints give away the answer; used on 3 real essays.
  - Known limitation until this step: "Check my fixes" is still the mock (`mockCheckFix`, in the browser). Since step 2 the comments are created on the server, so the browser has no rule for them: a comment turns "resolved" whenever its quoted words change, even if the problem is still there. Replace it with a real check (a `POST /api/verify-fixes` route); then delete `ruleByComment` and the rule part of `mockCheckFix`.

## Part 2: after the MVP (planned in detail later)

- Smarter feedback: grammar, clarity, structure checks together → agents, tool use, LanguageTool (Docker), Langfuse
- Personal coaching: error profile, rule cards, planning and self-review phases, tutor chat, expression help, practice mode → embeddings, vector search (RAG)
- Live feedback while revising → background jobs, Redis, caching, maybe a separate API server
- Launch → hosting, monitoring, privacy, eval write-up
