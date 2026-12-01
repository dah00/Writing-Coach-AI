import type { Metadata } from "next";
import { Suspense } from "react";
import { NewSessionForm } from "./new-session-form";

export const metadata: Metadata = {
  title: "New session · Writing Coach",
};

// Server component: static text only. The interactive form is a client component.
export default function NewSessionPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-8">
      <h1 className="text-2xl font-semibold tracking-tight">What are you writing?</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Pick a type to start. The title is optional.
      </p>
      {/* Suspense is required because the form reads ?state= from the URL. */}
      <Suspense fallback={null}>
        <NewSessionForm />
      </Suspense>
    </main>
  );
}
