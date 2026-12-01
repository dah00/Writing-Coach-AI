import type { Metadata } from "next";
import { Suspense } from "react";
import { StartTips } from "./start-tips";

export const metadata: Metadata = {
  title: "Before you start · Writing Coach",
};

export default function StartPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-8">
      {/* Suspense is required because StartTips reads the URL (id and ?state=). */}
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <StartTips />
      </Suspense>
    </main>
  );
}
