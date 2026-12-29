import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, Compass, Layers } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Binary Builds",
  description:
    "Binary Builds — Think. Build. Evolve. Independent technology and product portfolio by Prathamesh Salunkhe.",
};

export default async function VenturesPage() {
  const store = await readStore();
  const { profile } = store;
  const projects = sortPublished(store.techProjects);

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Entrepreneurship & Technology"
        title="Binary Builds"
        description={profile.binaryBuildsSummary}
        breadcrumbs={[{ label: "Binary Builds" }]}
        actions={
          <StatusBadge tone="accent">{profile.binaryBuildsSlogan}</StatusBadge>
        }
      />

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card-surface rounded-2xl p-6">
            <Compass className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              Think
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Identify real friction in pharmaceutical documentation, compliance
              workflows, everyday productivity, and interactive experiences.
            </p>
          </div>
          <div className="card-surface rounded-2xl p-6">
            <Code2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              Build
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Design focused, dependable software with clear architecture, clean
              interfaces, and honest scope.
            </p>
          </div>
          <div className="card-surface rounded-2xl p-6">
            <Layers className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              Evolve
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Iterate steadily from concept to working utility to durable product
              guided by user feedback.
            </p>
          </div>
        </div>

        <div className="mt-12">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Initiative Portfolio ({projects.length})
            </h2>
            <Link
              href="/projects"
              className="text-sm font-medium text-[var(--accent)] hover:underline"
            >
              View by status →
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="card-surface card-surface-hover flex flex-col rounded-2xl p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--text-muted)]">
                    {project.category}
                  </span>
                  <StatusBadge
                    tone={
                      project.status === "Released"
                        ? "success"
                        : project.status === "In Progress"
                          ? "accent"
                          : "neutral"
                    }
                  >
                    {project.status}
                  </StatusBadge>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">
                  {project.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.tagline}
                </p>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
                  View details
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
