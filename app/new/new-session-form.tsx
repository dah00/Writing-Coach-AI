"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSession } from "@/lib/api";
import { useDevState } from "@/lib/dev-state";
import { getSkipStartTips } from "@/lib/preferences";
import type { Genre } from "@/lib/types";
import { GENRE_INFO, GENRES } from "@/lib/genres";

const ERROR_MESSAGE = "Couldn't create the session. Pick a type to try again.";

export function NewSessionForm() {
  const router = useRouter();
  const devState = useDevState(["creating", "error"] as const);

  const [title, setTitle] = useState("");
  const [creatingGenre, setCreatingGenre] = useState<Genre | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isCreating = creatingGenre !== null || devState === "creating";
  const errorMessage = devState === "error" ? ERROR_MESSAGE : error;

  async function handlePick(genre: Genre) {
    setCreatingGenre(genre);
    setError(null);
    try {
      const session = await createSession(genre, title.trim() || undefined);
      // Stay "busy" while the next page loads, so the user can't click twice.
      // Skip the tips page if the user chose "Don't show this again" there.
      router.push(getSkipStartTips() ? `/sessions/${session.id}` : `/sessions/${session.id}/start`);
    } catch {
      setError(ERROR_MESSAGE);
      setCreatingGenre(null);
    }
  }

  return (
    <div className="mt-8 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="title" className="text-sm font-medium">
          Title <span className="font-normal text-zinc-500">(optional)</span>
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isCreating}
          maxLength={120}
          placeholder="For example: Application to Acme"
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:ring-zinc-800"
        />
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
        >
          {errorMessage}
        </p>
      )}

      {/* A disabled fieldset disables every button inside it. */}
      <fieldset disabled={isCreating} aria-busy={isCreating}>
        <legend className="text-sm font-medium">Type of writing</legend>
        <ul className="mt-2 grid gap-3 sm:grid-cols-2">
          {GENRES.map((genre) => (
            <li key={genre}>
              <button
                type="button"
                onClick={() => handlePick(genre)}
                className="h-full w-full rounded-lg border border-zinc-300 p-4 text-left transition-colors hover:border-zinc-500 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
              >
                <span className="font-medium">
                  {GENRE_INFO[genre].label}
                  {creatingGenre === genre && " · Creating…"}
                </span>
                <span className="mt-1 block text-sm text-zinc-600 dark:text-zinc-400">
                  {GENRE_INFO[genre].description}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      <p aria-live="polite" className="min-h-5 text-sm text-zinc-600 dark:text-zinc-400">
        {isCreating ? "Creating your session…" : ""}
      </p>
    </div>
  );
}
