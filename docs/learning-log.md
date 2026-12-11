# Learning log

One entry per finished feature or concept. Added by `/explain-back` or `/hint`, or by hand.

## Before this project

- Built multi-turn chat with streaming (Anthropic SDK), a tool-calling agent loop with parallel tools, Zod validation, a Next.js API route, a React frontend with useChat.
- Started RAG: embedded documents and ranked them by cosine similarity.
- Known habit to watch: copy-paste drift (stale references left in duplicated code).

<!-- New entries below, newest last:
## YYYY-MM-DD — <feature>
- Understood:
- Gap to study:
- Confused me:
-->

## 2026-12-04 — Autosave debounce (page 3a)

- Understood: a debounce waits until the user stops typing, then runs once. In `useAutosave`, a `useEffect` starts a `setTimeout(save, AUTOSAVE_DELAY_MS)` when the status is "unsaved", and its cleanup calls `clearTimeout`.
- Gap to study: I didn't know how to write a debounce from scratch. The dependency array was wrong twice (`[title, text]`, then `[status]`); the fix was `[status, save]`. Read "Removing Effect Dependencies" on react.dev.
- Confused me: how `clearTimeout()` resets the timer (`AUTOSAVE_DELAY_MS`) in our case.

## 2026-12-10 — Step 2: first backend route (POST /api/feedback)

- Understood: the request flow (save draft → fetch POST with { sessionId, genre, text } → route parses JSON, validates with Zod, returns 400 or 200 → requestFeedback checks res.ok and throws → page shows comments or the error state). fetch() doesn't throw on 400/500. Send only user-owned data; the server decides comments. UI check (disabled button) is for comfort, server check (Zod 400) is for safety. Rate limiting belongs on the server (429).
- Gap to study: "where does this run?" — browser vs server, and who can see or change it. Follow exactly what the code does at each step (missed that ignored answers are still saved into mockSessions, and still cost an AI call in step 3).
- Confused me: .env vs the server. .gitignore keeps the key off GitHub; using it only on the server keeps it from users. .env is read by the server, and the browser never touches the key. Also: `body: request.json()` was a JS label, not an assignment; shadowed `id` in mockReview; `"api/feedback"` without a leading `/` is relative to the page.
