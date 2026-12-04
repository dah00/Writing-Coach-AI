# UI prototype spec (Build order step 1)

Goal: a clickable prototype of the MVP pages with mock data, so Obe can see the components, actions, and data the app needs. Claude Code builds it one page at a time; Obe reviews and approves each page before the next.

## Rules for every page

- Build inside the existing Next.js app (App Router). Use the styling the project already has (Tailwind if installed). No new dependencies without asking Obe.
- Plain, unpolished UI. Simple, consistent layout. Polish comes near the end of the MVP.
- No backend, no database, no AI calls.
- **All data goes through `lib/api.ts`.** Each function is `async`, returns mock data from `lib/mock/`, and waits ~500 ms so loading states are visible. Pages never import mock data directly. Mark each function with `// TODO(human): replace mock with a real API call`.
- **Types live in `lib/types.ts`. Obe writes `Session` and `Comment`** (step 0). Don't write them for him.
- Every page has its states: loading, empty, error, plus page-specific ones. Add a dev-only way to view each state, e.g. `?state=empty`.
- **Product rule:** feedback shows hints only. Never show a corrected sentence or rewrite the user's text.
- Writing uses a plain `<textarea>` for now. The real editor (Tiptap) comes in build step 7.

## Build order

### Step 0: Types (Obe writes)
Claude Code creates `lib/types.ts` with `TODO(human)` placeholders for `Session` and `Comment`, and lists questions to help Obe decide the fields (for example: how does a comment point to the words it's about? what are its categories? how are hint levels stored? what statuses can a comment have?). Claude Code then reviews Obe's types. No pages until the types are approved.

### Page 1: New session (choose a genre)
- Route: `/new`
- Purpose: start writing in one click, no goal-setting.
- Shows: six genre cards (essay, email, cover letter, writing assignment, journal, other), each with a one-line description; optional title field.
- Actions: pick a genre → `createSession(genre, title?)` → go to page 2.
- States: creating (button busy), error creating.

### Page 2: Before you start (tips)
- **Open decision for Obe before building:** a section on page 1, or its own page (e.g. `/sessions/[id]/start`). Ask first.
- Shows: two ways to start, outline first or draft first, each with "good when…", plus "there's no single best way"; a simple visual of how the AI helps (you write → you review → AI gives hints, never rewrites); a short self-review checklist to use before asking the AI (read it aloud, check your main point, check each paragraph has one job).
- Actions: "Start writing" → editor; "Don't show this again" (stored in localStorage for the prototype).

### Page 3a: Editor, write mode
- Route: `/sessions/[id]`
- Shows: genre label, editable title, textarea, word count, autosave status ("Saving…", "Saved", "Couldn't save"), mode indicator, a note that the AI is off while writing.
- Actions: type (autosave via `saveDraft()`, debounced ~1 s); "Review my writing" → short dialog with the self-review checklist ("Did you review it yourself?") → feedback mode.
- States: loading session, session not found, save error.

### Page 3b: Editor, feedback mode
- Shows: the text, read-only, with highlighted words for each comment; a side panel of comments grouped by category (grammar, vocabulary, expression); one specific strength at the top ("What's working"). Each comment shows hint level 1; "More help" reveals level 2, then level 3. No corrected sentences.
- Actions: click a comment ↔ its highlight; reveal the next hint level; "Start revising" → revise mode.
- States: "AI is reviewing…" (mock delay 2–3 s), no issues found, error.

### Page 3c: Editor, revise mode
- Shows: the text, editable again; the comment list with statuses: open, edited (user changed those words), checking, resolved (green, with a short reason), still open (with a reason), dismissed (the user disagrees; shown muted).
- Actions: edit; "Dismiss" on a comment (user disagrees) → status dismissed; "Check my fixes" → `verifyFixes()` (mock: some resolved, one still open); "Finish session" → history.
- Note: keeping highlights in place while text changes is a hard problem for later (step 7). For the prototype, match comments by their quoted words.

### Page 4: History (home)
- Route: `/`
- Shows: sessions with title (or first words), genre, last edited, word count, status (in progress, reviewed, finished), number of open comments.
- Actions: open a session (continue), delete (with confirm), "New session" → page 1.
- States: empty ("Start your first piece of writing"), loading, error, delete failed.

## Expected `lib/api.ts` functions

`listSessions()`, `getSession(id)`, `createSession(genre, title?)`, `saveDraft(id, text, title?)`, `deleteSession(id)`, `requestFeedback(id)`, `verifyFixes(id, commentIds)`, `finishSession(id)` (the last two changed/added while building page 3c). These become the backend's API routes in step 2 onward.

## Done when

- The whole flow clicks through with mock data: history → new session → genre → tips → editor → feedback → fix turns green → back to history.
- Every state can be viewed.
- Obe has reviewed and approved each page, and `lib/api.ts` is the complete list of what the backend must provide.
