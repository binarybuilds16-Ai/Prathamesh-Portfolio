import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { TechProject } from "@/types/portfolio";

// Precomputed minimal geometric monogram motifs for Binary Builds products
const GLYPHS: Record<string, string> = {
  regintel: "M6 6h12v4H6zM6 14h7v4H6zM16 14h2v4h-2z",
  "resumecraft-ai": "M7 5h10v14H7zM9.5 9h5M9.5 12h5M9.5 15h3",
  flowcalc: "M6 6h12v12H6zM9 10h2M13 10h2M9 14h6",
  "one-complaint": "M12 5l7 13H5zM12 10v3.5M12 16h.01",
  "doc-scanner-pdf-suite": "M6 9V6h3M15 6h3v3M18 15v3h-3M9 18H6v-3M8 12h8",
  "raw-torque-offroad": "M4 15l4-6 4 4 4-7 4 9",
  "rise-of-dynasties-conquest": "M12 4l6 4v8l-6 4-6-4V8zM12 8v8",
};

export function BinaryBuildsShowcase({
  projects,
}: {
  projects: TechProject[];
}) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3.5 sm:grid-cols-2">
        {projects.map((p, idx) => {
          const isReleased = p.status === "Released";
          const isWip = p.status === "In Progress";
          const path = GLYPHS[p.slug] ?? "M6 6h12v12H6z";
          return (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className={`card-surface card-surface-hover group flex flex-col justify-between rounded-[22px] p-5 ${
                idx === 0 ? "sm:col-span-2" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--alt)] text-[var(--accent)] transition-transform duration-300 group-hover:scale-105">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d={path} />
                    </svg>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--alt)] px-2.5 py-0.5 font-mono-label text-[10px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isReleased
                          ? "bg-[var(--success)]"
                          : isWip
                            ? "status-dot-live bg-[var(--accent)]"
                            : "bg-[var(--text-muted)]"
                      }`}
                    />
                    {p.status}
                  </span>
                </div>

                <h3 className="mt-4 text-[1.06rem] font-semibold tracking-tight text-[var(--text-primary)]">
                  {p.name}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {p.tagline}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {p.technologies.slice(0, 2).map((t) => (
                    <span
                      key={t}
                      className="font-mono-label text-[10px] uppercase tracking-[0.06em] text-[var(--text-muted)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
