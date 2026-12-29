"use client";

import { useState } from "react";
import { Award } from "lucide-react";
import type { Certification } from "@/types/portfolio";

const FILTER_GROUPS = [
  { key: "All", label: "All" },
  { key: "Clinical Research", label: "Clinical" },
  { key: "Quality & Compliance", label: "Quality" },
  { key: "Technology & AI", label: "AI & Tech" },
  { key: "Registration", label: "Registration" },
];

export function CredentialsShowcase({
  certifications,
}: {
  certifications: Certification[];
}) {
  const [group, setGroup] = useState("All");

  const visible =
    group === "All"
      ? certifications
      : certifications.filter((c) => c.category === group);

  return (
    <div className="space-y-5">
      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label="Filter certifications"
      >
        {FILTER_GROUPS.map((g) => {
          const active = group === g.key;
          return (
            <button
              key={g.key}
              type="button"
              aria-pressed={active}
              onClick={() => setGroup(g.key)}
              className={`editorial-btn px-3.5 py-1.5 text-xs ${
                active ? "editorial-btn-main" : ""
              }`}
            >
              {g.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {visible.map((cert) => (
          <div
            key={cert.id}
            className="card-surface badge-tilt flex items-start gap-3 rounded-[18px] p-4"
          >
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium leading-snug text-[var(--text-primary)]">
                {cert.title}
              </p>
              <p className="font-mono-label mt-1 text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                {cert.category}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
