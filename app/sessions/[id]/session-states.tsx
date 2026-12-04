import Link from "next/link";

// Shared views for the states every /sessions/[id] page has.

export function SessionLoading() {
  return <p className="text-sm text-zinc-500">Loading your session…</p>;
}

export function SessionNotFound() {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-2xl font-semibold tracking-tight">Session not found</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        This session doesn&apos;t exist. In this prototype, sessions reset when you refresh the page.
      </p>
      <Link href="/new" className="self-start font-medium underline underline-offset-4">
        Start a new session
      </Link>
    </div>
  );
}

export function SessionLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col gap-3">
      <h1 className="text-2xl font-semibold tracking-tight">Couldn&apos;t load your session</h1>
      <button
        type="button"
        onClick={onRetry}
        className="self-start rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
      >
        Try again
      </button>
    </div>
  );
}
