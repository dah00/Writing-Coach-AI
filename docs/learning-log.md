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
