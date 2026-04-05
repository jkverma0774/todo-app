"use client";

import { useFormStatus } from "react-dom";

export function TodoSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 items-center justify-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(31,122,93,0.22)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Adding..." : "Add task"}
    </button>
  );
}
