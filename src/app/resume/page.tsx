import type { Metadata } from "next";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { ResumeBuilder } from "@/components/ResumeBuilder";

export const metadata: Metadata = {
  title: "Interactive Résumé",
  description:
    "Role-specific, ATS-friendly interactive CV builder and PDF export for Prathamesh Dattatraya Salunkhe.",
};

export default async function ResumePage() {
  const store = await readStore();
  const versions = store.resumeVersions.filter((v) => v.published);

  return (
    <div>
      <div className="no-print">
        <PageHeader
          eyebrow="Curriculum Vitae"
          title="Interactive Résumé"
          description="Switch between specialized CV versions generated strictly from one verified professional profile. Reorder or toggle sections and export a clean ATS-friendly PDF."
          breadcrumbs={[{ label: "Résumé" }]}
        />
      </div>

      <ResumeBuilder
        profile={store.profile}
        versions={versions}
        experiences={sortPublished(store.experiences)}
        education={sortPublished(store.education)}
        researchProjects={sortPublished(store.researchProjects)}
        publications={sortPublished(store.publications)}
        certifications={sortPublished(store.certifications)}
        skills={sortPublished(store.skills)}
        techProjects={sortPublished(store.techProjects)}
        activities={sortPublished(store.activities)}
      />
    </div>
  );
}
