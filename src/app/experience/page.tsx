import type { Metadata } from "next";
import { Briefcase, MapPin } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateRange } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Clinical research, regulatory training, and GMP quality assurance experience of Prathamesh Dattatraya Salunkhe.",
};

export default async function ExperiencePage() {
  const store = await readStore();
  const experiences = sortPublished(store.experiences);

  return (
    <div className="pb-12">
      <PageHeader
        eyebrow="Career Timeline"
        title="Professional Experience"
        description="Verified industry experience and structured training across clinical research, regulatory methodology, and pharmaceutical quality assurance."
        breadcrumbs={[{ label: "Experience" }]}
      />

      <section className="mx-auto max-w-4xl px-4 sm:px-6">
        <ol className="relative space-y-6 border-l border-[var(--border-strong)] pl-6 sm:pl-8">
          {experiences.map((exp) => (
            <li key={exp.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[33px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--accent)] sm:-left-[41px]"
              />
              <article className="card-surface rounded-3xl p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      {exp.organization}
                    </p>
                    <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                      {exp.role}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {exp.location}
                    </p>
                  </div>
                  <StatusBadge tone={exp.isCurrent ? "success" : "neutral"}>
                    {formatDateRange(exp.startDate, exp.endDate)}
                  </StatusBadge>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {exp.summary}
                </p>

                {exp.highlights.length > 0 && (
                  <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {exp.highlights.map((bullet, i) => (
                      <li key={i} className="flex gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {exp.skills.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-4">
                    {exp.skills.map((skill) => (
                      <StatusBadge key={skill}>{skill}</StatusBadge>
                    ))}
                  </div>
                )}
              </article>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
