import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Code2, Globe, Smartphone } from "lucide-react";
import { readStore } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { sanitizeHref } from "@/lib/validation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = await readStore();
  const project = store.techProjects.find(
    (p) => p.slug === slug && p.published
  );
  if (!project) return { title: "Project Not Found" };
  return { title: project.name, description: project.tagline };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await readStore();
  const project = store.techProjects.find(
    (p) => p.slug === slug && p.published
  );
  if (!project) notFound();

  const githubUrl = sanitizeHref(project.githubUrl);
  const liveUrl = sanitizeHref(project.liveUrl);
  const appUrl = sanitizeHref(project.appUrl);

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow={`${project.venture} · ${project.category}`}
        title={project.name}
        description={project.tagline}
        breadcrumbs={[
          { label: "Projects", href: "/projects" },
          { label: project.name },
        ]}
        actions={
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
        }
      />

      <section className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <article className="card-surface rounded-3xl p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Overview
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
              {project.description}
            </p>
          </article>

          <article className="card-surface rounded-3xl p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Objective
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
              {project.objective}
            </p>
          </article>

          <article className="card-surface rounded-3xl p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Personal Contribution
            </h2>
            <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
              {project.contribution}
            </p>
          </article>

          {project.screenshots.length > 0 && (
            <article className="card-surface rounded-3xl p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Screenshots
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {project.screenshots.map((shot, idx) => (
                  <figure
                    key={idx}
                    className="overflow-hidden rounded-2xl border border-[var(--border)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shot.url}
                      alt={shot.alt}
                      className="h-52 w-full object-cover"
                    />
                    <figcaption className="p-3 text-xs text-[var(--text-muted)]">
                      {shot.caption}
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
              Technologies
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <StatusBadge key={tech}>{tech}</StatusBadge>
              ))}
            </div>
          </div>

          <div className="card-surface rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Project Links
            </h2>
            {githubUrl || liveUrl || appUrl ? (
              <div className="mt-3 flex flex-col gap-2.5 text-sm">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5 font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Globe className="h-4 w-4 text-[var(--accent)]" />
                      Live Website
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5 font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Code2 className="h-4 w-4 text-[var(--accent)]" />
                      GitHub Repository
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {appUrl && (
                  <a
                    href={appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5 font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-[var(--accent)]" />
                      Application Link
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                Public repository and live deployment links are not yet published
                for this {project.status.toLowerCase()} project. They can be
                added from the Admin Dashboard once live.
              </p>
            )}
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All projects
          </Link>
        </aside>
      </section>
    </div>
  );
}
