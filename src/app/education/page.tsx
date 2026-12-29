import type { Metadata } from "next";
import { GraduationCap, MapPin } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Education",
  description:
    "Academic background of Prathamesh Dattatraya Salunkhe — M.Pharm in Pharmaceutical Quality Assurance and B.Pharm.",
};

export default async function EducationPage() {
  const store = await readStore();
  const education = sortPublished(store.education);

  return (
    <div className="pb-12">
      <PageHeader
        eyebrow="Academic Background"
        title="Education"
        description="Verified academic credentials culminating in M.Pharm – Pharmaceutical Quality Assurance."
        breadcrumbs={[{ label: "Education" }]}
      />

      <section className="mx-auto max-w-4xl space-y-5 px-4 sm:px-6">
        {education.map((edu, index) => (
          <article key={edu.id} className="card-surface rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <GraduationCap
                    className="h-4 w-4 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    {edu.degree}
                    {index === 0 ? " · Highest Qualification" : ""}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {edu.field}
                </h2>
                <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
                  {edu.institution}
                  {edu.university ? ` · ${edu.university}` : ""}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {edu.location}
                </p>
              </div>
              <div className="flex flex-col items-start gap-2 sm:items-end">
                <StatusBadge tone="accent">
                  {edu.startDate} – {edu.endDate}
                </StatusBadge>
                <StatusBadge tone="success">{edu.resultLabel}</StatusBadge>
              </div>
            </div>

            {edu.cgpaVerified && edu.cgpa ? (
              <p className="mt-4 text-sm text-[var(--text-secondary)]">
                CGPA: <strong className="text-[var(--text-primary)]">{edu.cgpa}</strong>
              </p>
            ) : edu.notes ? (
              <p className="mt-4 text-xs text-[var(--text-muted)]">{edu.notes}</p>
            ) : null}
          </article>
        ))}
      </section>
    </div>
  );
}
