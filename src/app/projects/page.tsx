import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Technology and product portfolio under Binary Builds by Prathamesh Salunkhe.",
};

export default async function ProjectsPage() {
  const store = await readStore();
  const projects = sortPublished(store.techProjects);

  const released = projects.filter((p) => p.status === "Released");
  const inProgress = projects.filter((p) => p.status === "In Progress");
  const concepts = projects.filter((p) => p.status === "Concept");

  const groups = [
    { label: "Released Products", items: released, tone: "success" as const },
    { label: "Work in Progress", items: inProgress, tone: "accent" as const },
    { label: "Concepts & Explorations", items: concepts, tone: "neutral" as const },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Binary Builds Portfolio"
        title="Technology Projects"
        description="Released products, active builds, and early product concepts are clearly separated so status is always transparent."
        breadcrumbs={[{ label: "Projects" }]}
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
        {groups.map((group) => (
          <section key={group.label}>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {group.label} ({group.items.length})
            </h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {group.items.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.slug}`}
                  className="card-surface card-surface-hover flex flex-col rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--text-muted)]">
                      {project.category}
                    </span>
                    <StatusBadge tone={group.tone}>{project.status}</StatusBadge>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                    {project.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {project.tagline}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3">
                    <div className="flex flex-wrap gap-1">
                      {project.technologies.slice(0, 2).map((t) => (
                        <span
                          key={t}
                          className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <ArrowRight className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
