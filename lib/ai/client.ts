import { anthropic } from "@ai-sdk/anthropic";
import {
  generateText,
  NoObjectGeneratedError,
  Output,
  type LanguageModelUsage,
} from "ai";
import type { z } from "zod";

// The one door to the AI model. Every LLM call in the app goes through
// generateStructured(), so every call is logged the same way:
// input, output, tokens, cost, and latency.

const MODEL_ID = "claude-sonnet-5-5";

// US dollars per 1 million tokens (Anthropic price list, checked 2026-12-13).
// Update when you change MODEL_ID. Cache writes cost 1.25x normal input.
const PRICE_PER_MILLION = {
  input: 2.0,
  cacheWrite: 2.5,
  cacheRead: 0.1,
  output: 10.0,
};

// Thinking tokens also count toward this limit, so leave room.
const MAX_OUTPUT_TOKENS = 16_000;

export function costInDollars(usage: LanguageModelUsage): number {
  const { noCacheTokens, cacheReadTokens, cacheWriteTokens } =
    usage.inputTokenDetails;
  const tokens =
    (noCacheTokens ?? usage.inputTokens ?? 0) * PRICE_PER_MILLION.input +
    (cacheWriteTokens ?? 0) * PRICE_PER_MILLION.cacheWrite +
    (cacheReadTokens ?? 0) * PRICE_PER_MILLION.cacheRead +
    (usage.outputTokens ?? 0) * PRICE_PER_MILLION.output;
  return tokens / 1_000_000;
}

interface StructuredCall<S extends z.ZodType> {
  label: string; // which feature made the call, e.g. "review". Shows in the log.
  system: string;
  prompt: string;
  schema: S;
}

// Sends one request and returns the model's answer, already checked against
// `schema`. Throws if the call fails or the answer doesn't match the schema.
export async function generateStructured<S extends z.ZodType>({
  label,
  system,
  prompt,
  schema,
}: StructuredCall<S>): Promise<z.infer<S>> {
  const startedAt = performance.now();
  try {
    const { output, usage } = await generateText({
      model: anthropic(MODEL_ID),
      system,
      prompt,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      output: Output.object({ schema }),
    });
    // The SDK already checked `output` against the schema, but with a generic
    // schema TypeScript only knows it as `unknown`. Parsing again is cheap and
    // gives us the real type without an `as` cast.
    const parsed = schema.parse(output);
    logCall({ label, ok: true, startedAt, usage, prompt, output: parsed });
    return parsed;
  } catch (error) {
    // A broken answer still cost tokens, and its raw text helps you debug the prompt.
    const failed = NoObjectGeneratedError.isInstance(error) ? error : undefined;
    logCall({
      label,
      ok: false,
      startedAt,
      usage: failed?.usage,
      prompt,
      output: failed?.text,
      error,
    });
    throw error;
  }
}

function logCall(entry: {
  label: string;
  ok: boolean;
  startedAt: number;
  usage?: LanguageModelUsage;
  prompt: string;
  output: unknown;
  error?: unknown;
}) {
  const { label, ok, startedAt, usage, prompt, output, error } = entry;
  // Dev-only logging to the terminal. The prompt and output contain the
  // user's writing: before launch, decide what to keep and for how long.
  const line = {
    label,
    ok,
    model: MODEL_ID,
    latencyMs: Math.round(performance.now() - startedAt),
    inputTokens: usage?.inputTokens,
    outputTokens: usage?.outputTokens,
    reasoningTokens: usage?.outputTokenDetails.reasoningTokens,
    costUsd: usage ? Number(costInDollars(usage).toFixed(5)) : undefined,
    prompt,
    output,
    error: error instanceof Error ? `${error.name}: ${error.message}` : error,
  };
  if (ok) console.info("[llm]", line);
  else console.error("[llm]", line);
}
