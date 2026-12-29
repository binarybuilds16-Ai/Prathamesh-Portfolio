import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Lock } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = await readStore();
  const project = store.researchProjects.find(
    (r) => r.slug === slug && r.published
  );
  if (!project) return { title: "Research Not Found" };
  return {
    title: project.shortTitle,
    description: project.summary,
  };
}

export default async function ResearchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await readStore();
  const project = store.researchProjects.find(
    (r) => r.slug === slug && r.published
  );
  if (!project) notFound();

  const relatedPubs = sortPublished(store.publications).filter((p) =>
    project.relatedPublicationIds.includes(p.id)
  );

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow={project.category}
        title={project.title}
        description={project.summary}
        breadcrumbs={[
          { label: "Research", href: "/research" },
          { label: project.shortTitle },
        ]}
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusBadge>{project.period}</StatusBadge>
            <StatusBadge tone="accent">{project.status}</StatusBadge>
          </div>
        }
      />

      <section className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <article className="card-surface rounded-3xl p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Abstract
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
              {project.abstract || "No public abstract added yet."}
            </p>
          </article>

          <article className="card-surface rounded-3xl p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Methodology
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
              {project.methodology ||
                "Detailed methodology can be published from the Admin Dashboard."}
            </p>
          </article>

          <article className="card-surface rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Research Findings
              </h2>
              {!project.findingsPublished && (
                <StatusBadge tone="warning">
                  <Lock className="mr-1 h-3 w-3" aria-hidden="true" />
                  Private until approved
                </StatusBadge>
              )}
            </div>
            {project.findingsPublished && project.findings ? (
              <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
                {project.findings}
              </p>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] p-5 text-sm text-[var(--text-secondary)]">
                Unpublished research findings are intentionally kept private by
                default to protect scientific integrity and ongoing publication
                workflows. They can be approved and published directly from the
                Admin Dashboard.
              </div>
            )}
          </article>

          {project.labPhotos.length > 0 && (
            <article className="card-surface rounded-3xl p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Laboratory Photographs
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {project.labPhotos.map((photo, idx) => (
                  <figure
                    key={idx}
                    className="overflow-hidden rounded-2xl border border-[var(--border)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={photo.alt}
                      className="h-48 w-full object-cover"
                    />
                    <figcaption className="p-3 text-xs text-[var(--text-muted)]">
                      {photo.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </article>
          )}
        </div>

        <aside className="space-y-5">
          <div className="card-surface rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Techniques &amp; Focus
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.techniques.map((tech) => (
                <StatusBadge key={tech}>{tech}</StatusBadge>
              ))}
            </div>
          </div>

          <div className="card-surface rounded-2xl p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <BookOpen className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              Related Publications
            </h2>
            {relatedPubs.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {relatedPubs.map((pub) => (
                  <li key={pub.id} className="text-sm">
                    <Link
                      href="/publications"
                      className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                    >
                      {pub.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {pub.venue} · {pub.publicationDate}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-[var(--text-muted)]">
                No linked public publications yet.
              </p>
            )}
          </div>

          <Link
            href="/research"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to all research
          </Link>
        </aside>
      </section>
    </div>
  );
}
