"use client";

import { useSearchParams } from "next/navigation";

// Dev-only helper: force a page state with ?state=..., e.g. /new?state=error.
// Returns null in production builds, or when the value is not in `allowed`.
// Components that call this must be inside <Suspense> (Next.js reads the URL at request time).
export function useDevState<T extends string>(allowed: readonly T[]): T | null {
  const searchParams = useSearchParams();
  if (process.env.NODE_ENV === "production") return null;
  const value = searchParams.get("state");
  return allowed.find((state) => state === value) ?? null;
}
