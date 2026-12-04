"use client";

import { useEffect, useRef } from "react";
import { SELF_REVIEW_CHECKLIST } from "@/lib/self-review";

// Uses the browser's built-in <dialog>: it handles focus, the Esc key, and the backdrop.
export function ReviewDialog({
  open,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // Keep the real <dialog> in sync with the `open` prop.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onCancel} // Esc key or close() → treat as "Not yet"
      aria-labelledby="review-dialog-title"
      aria-describedby="review-dialog-description"
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-lg border border-zinc-300 bg-white p-6 text-zinc-900 backdrop:bg-black/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
    >
      <h2 id="review-dialog-title" className="text-lg font-semibold">
        Did you review it yourself?
      </h2>
      <p
        id="review-dialog-description"
        className="mt-1 text-sm text-zinc-600 dark:text-zinc-400"
      >
        You learn more when you find problems first.
      </p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
        {SELF_REVIEW_CHECKLIST.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Not yet
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-full bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Yes, get feedback
        </button>
      </div>
    </dialog>
  );
}
