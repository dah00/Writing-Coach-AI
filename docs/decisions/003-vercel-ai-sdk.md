# 003 — Vercel AI SDK with the Anthropic provider

Date: 2026-12-13 · Status: accepted

## Context

Step 3 makes the first real AI call: `POST /api/feedback` sends the user's text and the review prompt to a model and needs a JSON answer that matches a Zod schema. We need a library to make that call. Learning goal: understand prompts, structured output, tokens, and cost.

## Options

| Option                                                          | Pros                                                                                                                                                                                | Cons                                                                                                                                                                                                         |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Vercel AI SDK (`ai`) + Anthropic provider (`@ai-sdk/anthropic`) | One API for all providers, so switching models is a one-line change. `Output.object({ schema })` takes a Zod schema directly. UI helpers (`useChat`, streaming) for later features. | A layer between us and Anthropic: some features arrive later or work differently. Two ways to name models (provider vs. gateway strings), which already caused one bug. Docs are split between two projects. |
| Anthropic SDK (`@anthropic-ai/sdk`)                             | Direct access: every Anthropic feature (prompt caching, effort, refusal fallbacks) on day one. One set of docs.                                                                     | Tied to one provider. Less help for UI streaming.                                                                                                                                                            |

## Decision

- Use the Vercel AI SDK with the Anthropic provider. Model: `claude-sonnet-5-5`.
- All calls go through `generateStructured()` in `lib/ai/client.ts`, so the SDK is used in one place only.

## Why (in Obe's words)

- A higher level of abstraction makes building the app simpler.
- Flexibility: I can switch AI models or providers without rewriting the calls.
- Rich UI tools for the features I'll build later.

## Consequences

- Easier: trying other models in step 4 evals; streaming UI later.
- Harder: Anthropic-only features need provider options; check the AI SDK docs first, then Anthropic's.
- Revisit if: we need an Anthropic feature the SDK doesn't support, or the extra layer makes debugging hard.
