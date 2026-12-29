"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--warning)]">
        Something went wrong
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
        Unable to load this page
      </h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        {error.message || "An unexpected error occurred while rendering this view."}
      </p>
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[var(--accent-on)] transition hover:bg-[var(--accent-hover)]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2 text-sm font-medium text-[var(--text-primary)]"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
