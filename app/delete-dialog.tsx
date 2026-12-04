"use client";

import { useEffect, useRef } from "react";

// "Delete this session?" confirm. Same native <dialog> pattern as the review dialog:
// the browser handles focus, the Esc key, and the backdrop.
export function DeleteDialog({
  name,
  onCancel,
  onConfirm,
}: {
  name: string | null; // the session's display name; null = closed
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = name !== null;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onCancel} // Esc key → treat as "Cancel"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description"
      className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-lg border border-zinc-300 bg-white p-6 text-zinc-900 backdrop:bg-black/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
    >
      <h2 id="delete-dialog-title" className="text-lg font-semibold">
        Delete this session?
      </h2>
      <p
        id="delete-dialog-description"
        className="mt-1 text-sm text-zinc-600 dark:text-zinc-400"
      >
        &ldquo;{name}&rdquo; and its feedback will be gone for good.
      </p>
      <div className="mt-6 flex justify-end gap-2">
        {/* First button gets focus: the safe choice. */}
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-full bg-red-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-600"
        >
          Delete
        </button>
      </div>
    </dialog>
  );
}
