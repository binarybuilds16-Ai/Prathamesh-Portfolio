import type { Metadata } from "next";
import { ArrowUpRight, BookOpen, FileBadge, Newspaper } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { sanitizeHref } from "@/lib/validation";
import type { Publication } from "@/types/portfolio";

export const metadata: Metadata = {
  title: "Publications & Intellectual Property",
  description:
    "Peer-reviewed journal articles, patent publications, and science magazine articles by Prathamesh Dattatraya Salunkhe.",
};

function PublicationCard({ pub }: { pub: Publication }) {
  const safeExternal = sanitizeHref(pub.externalUrl);
  return (
    <article className="card-surface rounded-3xl p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            tone={
              pub.category === "patent"
                ? "warning"
                : pub.category === "journal"
                  ? "accent"
                  : "neutral"
            }
          >
            {pub.category === "journal"
              ? "Journal Article"
              : pub.category === "patent"
                ? "Patent Publication"
                : "Magazine Article"}
          </StatusBadge>
          {pub.patentStatus && <StatusBadge>{pub.patentStatus}</StatusBadge>}
        </div>
        <span className="text-xs font-medium text-[var(--text-muted)]">
          {pub.publicationDate}
        </span>
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
        {pub.title}
      </h3>
      <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
        {pub.venue}
      </p>

      {pub.authorRole && (
        <p className="mt-1.5 text-xs font-medium text-[var(--accent)]">
          {pub.authorRole}
        </p>
      )}

      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        {pub.summary}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
        <div className="flex flex-wrap gap-1.5">
          {pub.keywords.map((kw) => (
            <StatusBadge key={kw}>{kw}</StatusBadge>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          {pub.doi && (
            <span className="font-mono text-[var(--text-muted)]">
              DOI: {pub.doi}
            </span>
          )}
          {safeExternal && (
            <a
              href={safeExternal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
            >
              View record
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default async function PublicationsPage() {
  const store = await readStore();
  const pubs = sortPublished(store.publications);

  const journals = pubs.filter((p) => p.category === "journal");
  const patents = pubs.filter((p) => p.category === "patent");
  const magazines = pubs.filter((p) => p.category === "magazine");

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Scholarly Record"
        title="Publications & Intellectual Property"
        description="Deduplicated record separated into journal articles, patent publications, and magazine articles. Only verified roles, dates, and identifiers are displayed; patent publications are not claimed as granted patents."
        breadcrumbs={[{ label: "Publications" }]}
      />

      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6">
        <section>
          <div className="mb-5 flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Journal Articles ({journals.length})
            </h2>
          </div>
          <div className="space-y-4">
            {journals.map((pub) => (
              <PublicationCard key={pub.id} pub={pub} />
            ))}
          </div>
        </section>

        <section>
          <div className="mb-5 flex items-center gap-2.5">
            <FileBadge className="h-5 w-5 text-[var(--warning)]" aria-hidden="true" />
            <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Patent Publications ({patents.length})
            </h2>
          </div>
          <div className="space-y-4">
            {patents.map((pub) => (
              <PublicationCard key={pub.id} pub={pub} />
            ))}
          </div>
        </section>

        <section>
          <div className="mb-5 flex items-center gap-2.5">
            <Newspaper className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Magazine Articles ({magazines.length})
            </h2>
          </div>
          <div className="space-y-4">
            {magazines.map((pub) => (
              <PublicationCard key={pub.id} pub={pub} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
