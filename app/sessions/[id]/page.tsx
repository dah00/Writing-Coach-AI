import type { Metadata } from "next";
import { Suspense } from "react";
import { SessionEditor } from "./session-editor";
import { SessionLoading } from "./session-states";

export const metadata: Metadata = {
  title: "Editor · Writing Coach",
};

export default function SessionPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-8">
      {/* Suspense is required because SessionEditor reads the URL (id and ?state=). */}
      <Suspense fallback={<SessionLoading />}>
        <SessionEditor />
      </Suspense>
    </main>
  );
}
