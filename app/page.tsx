import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SessionList } from "./session-list";

export const metadata: Metadata = {
  title: "Your writing · Writing Coach",
};

// Server component: static text only. The list is a client component (it loads data).
export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Your writing
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Pick up where you left off, or start something new.
          </p>
        </div>
        <Link
          href="/new"
          className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          New session
        </Link>
      </div>
      {/* Suspense is required because the list reads ?state= from the URL. */}
      <Suspense fallback={null}>
        <SessionList />
      </Suspense>
    </main>
  );
}
