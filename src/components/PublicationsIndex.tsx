"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import type { Publication, PublicationCategory } from "@/types/portfolio";
import { sanitizeHref } from "@/lib/validation";

const FILTERS: Array<{ key: "all" | PublicationCategory; label: string }> = [
  { key: "all", label: "All" },
  { key: "journal", label: "Journal Articles" },
  { key: "patent", label: "Patent Pub." },
  { key: "magazine", label: "Magazine" },
];

export function PublicationsIndex({
  publications,
}: {
  publications: Publication[];
}) {
  const [filter, setFilter] = useState<"all" | PublicationCategory>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible =
    filter === "all"
      ? publications
      : publications.filter((p) => p.category === filter);

  const copyDoi = async (id: string, doi: string) => {
    try {
      await navigator.clipboard.writeText(doi);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter publications">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const count =
            f.key === "all"
              ? publications.length
              : publications.filter((p) => p.category === f.key).length;
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.key)}
              className={`editorial-btn px-3.5 py-1.5 text-xs ${
                active ? "editorial-btn-main" : ""
              }`}
            >
              {f.label}
              <span className="font-mono-label text-[10px] opacity-75">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {visible.map((pub) => {
          const ext = sanitizeHref(pub.externalUrl);
          const isLead = pub.authorRole?.toLowerCase().includes("first");
          return (
            <article
              key={pub.id}
              className={`card-surface card-surface-hover rounded-[22px] p-5 sm:p-6 ${
                isLead ? "border-l-[3px] border-l-[var(--accent)]" : ""
              }`}
            >
              <div className="grid gap-3 sm:grid-cols-[72px_1fr] sm:gap-5">
                <div>
                  <span className="font-display text-2xl font-medium tracking-tight text-[var(--text-primary)]">
                    {pub.year}
                  </span>
                  <span className="font-mono-label block text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    {pub.category === "patent"
                      ? "Patent"
                      : pub.category === "journal"
                        ? "Journal"
                        : "Magazine"}
                  </span>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isLead && (
                      <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-label text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--accent)]">
                        First &amp; Corresponding Author
                      </span>
                    )}
                    {pub.category === "patent" && (
                      <span className="rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 font-mono-label text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--warning)]">
                        Published (Not Granted)
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-[1rem] font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
                    {pub.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {pub.venue} · {pub.publicationDate}
                  </p>

                  {(pub.doi || ext) && (
                    <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs">
                      {pub.doi && (
                        <button
                          type="button"
                          onClick={() => copyDoi(pub.id, pub.doi!)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--alt)] px-2.5 py-1 font-mono-label text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          {copiedId === pub.id ? (
                            <>
                              <Check className="h-3 w-3 text-[var(--success)]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              DOI: {pub.doi}
                            </>
                          )}
                        </button>
                      )}
                      {ext && (
                        <a
                          href={ext}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                        >
                          Open record
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
