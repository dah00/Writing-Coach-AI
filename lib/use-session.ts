"use client";

import { useCallback, useEffect, useState } from "react";
import { getSession } from "@/lib/api";
import type { Session } from "@/lib/types";

// One value describes the whole load state, so impossible mixes
// (like "loading" and "error" at the same time) can't happen.
export type SessionLoadState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error" }
  | { status: "ready"; session: Session };

// Loads one session by id. Used by every /sessions/[id] page.
export function useSession(id: string) {
  const [load, setLoad] = useState<SessionLoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0); // bump to retry after an error

  useEffect(() => {
    // Ignore the answer if the user left the page (or retried) before it arrived.
    let ignore = false;
    getSession(id)
      .then((session) => {
        if (!ignore) setLoad(session ? { status: "ready", session } : { status: "not-found" });
      })
      .catch(() => {
        if (!ignore) setLoad({ status: "error" });
      });
    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  const retry = useCallback(() => {
    setLoad({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { load, retry };
}
