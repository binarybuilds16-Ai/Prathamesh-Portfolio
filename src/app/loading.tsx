export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-4 py-14 sm:px-6">
      <div className="h-4 w-28 rounded-full bg-[var(--surface-subtle)]" />
      <div className="mt-4 h-10 w-2/3 rounded-xl bg-[var(--surface-subtle)]" />
      <div className="mt-3 h-5 w-1/2 rounded-lg bg-[var(--surface-subtle)]" />
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <div className="h-44 rounded-2xl bg-[var(--surface-subtle)]" />
        <div className="h-44 rounded-2xl bg-[var(--surface-subtle)]" />
        <div className="h-44 rounded-2xl bg-[var(--surface-subtle)]" />
      </div>
    </div>
  );
}
