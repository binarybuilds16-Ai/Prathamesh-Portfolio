import type { Metadata } from "next";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Skills & Competencies",
  description:
    "Clinical research, quality assurance, regulatory, scientific research, and technology competencies.",
};

export default async function SkillsPage() {
  const store = await readStore();
  const skills = sortPublished(store.skills);

  const grouped = skills.reduce<Record<string, typeof skills>>((acc, s) => {
    acc[s.category] = acc[s.category] ?? [];
    acc[s.category].push(s);
    return acc;
  }, {});

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Competencies"
        title="Skills & Capabilities"
        description="Core competencies organized across clinical research operations, pharmaceutical quality assurance, scientific research, and digital product building."
        breadcrumbs={[{ label: "Skills" }]}
      />

      <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:grid-cols-2">
        {Object.entries(grouped).map(([category, items]) => (
          <section key={category} className="card-surface rounded-3xl p-6 sm:p-7">
            <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              {category}
            </h2>
            <ul className="mt-5 space-y-3">
              {items.map((skill) => (
                <li
                  key={skill.id}
                  className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-0 last:pb-0"
                >
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {skill.name}
                  </span>
                  <StatusBadge
                    tone={
                      skill.proficiency === "Core"
                        ? "accent"
                        : skill.proficiency === "Proficient"
                          ? "success"
                          : "neutral"
                    }
                  >
                    {skill.proficiency}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
