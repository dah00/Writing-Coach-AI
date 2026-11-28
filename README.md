# AI Writing Coach

A web app that coaches people to write better on their own. You draft first and review your own work, then you get hints. The AI never writes your sentences for you.

> Status: early development (build step 1, clickable UI prototype). Not usable yet.

## Why

Grammar correctors fix your mistakes without teaching you anything. Chatbots rewrite your whole text, so your skills never improve. This coach does the opposite: it holds back the answer, points at the problem, and lets you make the fix yourself. Read the full product requirements in [docs/prd.md](docs/prd.md).

## Repo layout

One Next.js app. Folders are added only when a build step needs them.

```
app/     pages and API routes
lib/     shared code (types, data access)
public/  static files
docs/    product requirements, build order, design decisions
```

## Getting started

Requires Node 24.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Scripts

| Command             | What it does          |
| ------------------- | --------------------- |
| `npm run dev`       | Starts the dev server |
| `npm run build`     | Builds for production |
| `npm run lint`      | Lints the code        |
| `npm run typecheck` | Type-checks the code  |

## Docs

- [Product requirements](docs/prd.md)
- [Build order](docs/build-order.md)
- [Learning plan](docs/learning-plan.md)
- [UI prototype spec](docs/ui-prototype.md)
- [Design decisions](docs/decisions/)
