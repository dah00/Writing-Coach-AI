# 002 — One Next.js app (replaces 001)

Date: 2026-11-28 · Status: accepted

## Context

Decision 001 split the repo into `apps/web`, `apps/api` (Hono), and `packages/shared` before any feature needed them. The new learning plan says: add a tool only when a step needs it. Steps 1–8 run fine in one Next.js app, because its API routes are a real backend.

## Options

| Option                                        | Pros                                                                                     | Cons                                                                                |
| --------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| A. Flatten to one Next.js app at the root     | Matches the plan and docs (`app/`, `lib/`); nothing unused to explain; one `npm run dev` | Undoes setup work (small)                                                           |
| B. Keep the monorepo, work only in `apps/web` | No file moves                                                                            | Every doc path is one folder off; an empty API server and shared package sit unused |

## Decision

A. One Next.js app at the repo root. Pages and API routes live in `app/`, shared types in `lib/types.ts`. Kept from 001: `noUncheckedIndexedAccess` in `tsconfig.json`.

## Why (in Obe's words)

<!-- Obe: fill this in. -->

## Consequences

- Easier: simple setup; frontend and API routes share types with a normal import.
- Harder: nothing yet. Background jobs (Part 2) may not fit well inside Next.js.
- Revisit when: a Part 2 feature needs a long-running server (queues, workers). Then split out a separate API, with a real reason.
