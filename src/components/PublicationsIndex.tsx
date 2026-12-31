"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Download, Quote, Search } from "lucide-react";
import type { Publication, PublicationCategory } from "@/types/portfolio";
import { bibFilename, formatApa, formatBibTex } from "@/lib/citations";
import { sanitizeHref } from "@/lib/validation";

const FILTERS: Array<{ key: "all" | PublicationCategory; label: string }> = [
  { key: "all", label: "All" },
  { key: "journal", label: "Journal Articles" },
  { key: "patent", label: "Patent Pub." },
  { key: "magazine", label: "Magazine" },
];

export function PublicationsIndex({
  publications,
  detailed = false,
}: {
  publications: Publication[];
  detailed?: boolean;
}) {
  const [filter, setFilter] = useState<"all" | PublicationCategory>("all");
  const [query, setQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [openCiteId, setOpenCiteId] = useState<string | null>(null);
  const [citeFormat, setCiteFormat] = useState<"bibtex" | "apa">("bibtex");

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = publications.filter((publication) => {
    if (filter !== "all" && publication.category !== filter) return false;
    const record = [
      publication.title,
      publication.venue,
      publication.doi,
      ...publication.keywords,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => record.includes(term));
  });

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(
        () => setCopiedKey((prev) => (prev === key ? null : prev)),
        2000
      );
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const downloadBib = (pub: Publication) => {
    const content = formatBibTex(pub);
    const blob = new Blob([content], { type: "application/x-bibtex;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = bibFilename(pub);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {detailed && (
        <label className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search publications</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, venue, topic, or DOI"
            className="min-h-12 min-w-0 flex-1 bg-transparent text-sm placeholder:text-[var(--text-muted)]"
          />
        </label>
      )}
      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label="Filter publications"
      >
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
              aria-pressed={active}
              onClick={() => setFilter(f.key)}
              className={`editorial-btn px-3.5 py-1.5 text-xs ${
                active ? "editorial-btn-main" : ""
              }`}
            >
              {f.label}
              <span className="font-mono-label text-[10px] opacity-75">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <p
        role="status"
        className={
          detailed || visible.length === 0
            ? "text-sm text-[var(--text-muted)]"
            : "sr-only"
        }
      >
        {visible.length === 0
          ? "No matching publications."
          : `${visible.length} ${visible.length === 1 ? "publication" : "publications"}`}
      </p>

      <div className="space-y-3">
        {visible.map((pub) => {
          const ext = sanitizeHref(pub.externalUrl);
          const citeOpen = openCiteId === pub.id;
          const citationText =
            citeFormat === "bibtex" ? formatBibTex(pub) : formatApa(pub);
          const citeCopyKey = `cite:${pub.id}:${citeFormat}`;

          return (
            <article
              key={pub.id}
              className="card-surface card-surface-hover rounded-[22px] p-5 sm:p-6"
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
                    {pub.authorRole && (
                      <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono-label text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--accent)]">
                        {pub.authorRole}
                      </span>
                    )}
                    {pub.patentStatus && (
                      <span className="rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 font-mono-label text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--warning)]">
                        {pub.patentStatus}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-[1rem] font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
                    {pub.title}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {pub.venue} · {pub.publicationDate}
                  </p>

                  {detailed && (
                    <details className="publication-details mt-3 text-sm text-[var(--text-secondary)]">
                      <summary className="inline-flex cursor-pointer items-center gap-2 font-medium text-[var(--accent)]">
                        Abstract &amp; keywords{" "}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </summary>
                      {pub.authors && (
                        <p className="mt-2 font-medium">{pub.authors}</p>
                      )}
                      <p className="mt-2">{pub.summary}</p>
                      <p className="mt-2 text-xs">{pub.keywords.join(" · ")}</p>
                    </details>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs">
                    {pub.doi && (
                      <button
                        type="button"
                        onClick={() => copyText(`doi:${pub.id}`, pub.doi!)}
                        aria-live="polite"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--alt)] px-2.5 py-1 font-mono-label text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        {copiedKey === `doi:${pub.id}` ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--success)]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span className="break-all text-left">
                              DOI: {pub.doi}
                            </span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      aria-expanded={citeOpen}
                      onClick={() =>
                        setOpenCiteId((prev) => (prev === pub.id ? null : pub.id))
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--alt)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Quote className="h-3 w-3" aria-hidden="true" />
                      Cite
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadBib(pub)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--alt)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Download className="h-3 w-3" aria-hidden="true" />
                      .bib
                    </button>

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

                  {citeOpen && (
                    <div className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex gap-1.5" role="group" aria-label="Citation format">
                          {(["bibtex", "apa"] as const).map((fmt) => (
                            <button
                              key={fmt}
                              type="button"
                              aria-pressed={citeFormat === fmt}
                              onClick={() => setCiteFormat(fmt)}
                              className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                                citeFormat === fmt
                                  ? "bg-[var(--accent)] text-[var(--accent-on)]"
                                  : "border border-[var(--border)] text-[var(--text-secondary)]"
                              }`}
                            >
                              {fmt === "bibtex" ? "BibTeX" : "APA"}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(citeCopyKey, citationText)}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                        >
                          {copiedKey === citeCopyKey ? (
                            <>
                              <Check className="h-3 w-3 text-[var(--success)]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy {citeFormat === "bibtex" ? "BibTeX" : "APA"}
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-[var(--alt)] p-3 font-mono-label text-[11px] leading-relaxed text-[var(--text-primary)]">
                        {citationText}
                      </pre>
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
