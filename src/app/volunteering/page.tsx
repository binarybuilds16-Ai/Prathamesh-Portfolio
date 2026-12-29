import type { Metadata } from "next";
import { HeartHandshake, Presentation, Users } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Volunteering & Leadership",
  description:
    "National Service Scheme (NSS) volunteering, academic leadership, conferences, webinars, and workshops.",
};

export default async function VolunteeringPage() {
  const store = await readStore();
  const activities = sortPublished(store.activities);

  const iconFor = (cat: string) => {
    if (cat === "Volunteering") return HeartHandshake;
    if (cat === "Leadership") return Users;
    return Presentation;
  };

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Community & Leadership"
        title="Volunteering & Activities"
        description="Community service through the National Service Scheme (NSS), academic leadership, and ongoing participation in pharmaceutical conferences, webinars, and workshops."
        breadcrumbs={[{ label: "Volunteering" }]}
      />

      <section className="mx-auto max-w-4xl space-y-5 px-4 sm:px-6">
        {activities.map((act) => {
          const Icon = iconFor(act.category);
          return (
            <article key={act.id} className="card-surface rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {act.category}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                    {act.title}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
                    {act.organization}
                  </p>
                </div>
                <StatusBadge tone={act.category === "Volunteering" ? "success" : "neutral"}>
                  {act.period}
                </StatusBadge>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {act.summary}
              </p>
              {act.highlights.length > 0 && (
                <ul className="mt-4 space-y-2 text-sm text-[var(--text-secondary)]">
                  {act.highlights.map((h, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
