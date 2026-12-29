import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FlaskConical, Lock } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Pharmaceutical and sustainable nanotechnology research projects by Prathamesh Dattatraya Salunkhe.",
};

export default async function ResearchPage() {
  const store = await readStore();
  const research = sortPublished(store.researchProjects);

  return (
    <div className="pb-12">
      <PageHeader
        eyebrow="Scientific Research"
        title="Research Projects"
        description="Academic investigations spanning eco-friendly nanoparticle fabrication, biomass cellulose recovery, and marketed formulation evaluation. Unpublished findings remain private until explicitly approved."
        breadcrumbs={[{ label: "Research" }]}
      />

      <section className="mx-auto max-w-6xl space-y-5 px-4 sm:px-6">
        {research.map((item) => (
          <Link
            key={item.id}
            href={`/research/${item.slug}`}
            className="card-surface card-surface-hover block rounded-3xl p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                {item.category}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge>{item.period}</StatusBadge>
                <StatusBadge tone="accent">{item.status}</StatusBadge>
                {!item.findingsPublished && (
                  <StatusBadge tone="warning">
                    <Lock className="mr-1 h-3 w-3" aria-hidden="true" />
                    Findings Private
                  </StatusBadge>
                )}
              </div>
            </div>

            <h2 className="mt-3 text-xl font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
              {item.title}
            </h2>
            <p className="mt-2.5 max-w-4xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {item.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
              <div className="flex flex-wrap gap-1.5">
                {item.techniques.map((tech) => (
                  <StatusBadge key={tech}>{tech}</StatusBadge>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
                View research details
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
