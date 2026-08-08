"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  pending: externalPending,
  children,
}: {
  pending?: boolean;
  children: React.ReactNode;
}) {
  const { pending: formPending } = useFormStatus();
  const pending = formPending || externalPending;

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
    >
      {pending ? "下单中..." : children}
    </button>
  );
}
