import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { PublicationsIndex } from "@/components/PublicationsIndex";
import { readStore, sortPublished } from "@/lib/cms-store";

export const metadata: Metadata = {
  title: "Publications & Intellectual Property",
  description:
    "Journal articles, patent publications, and science magazine articles by Prathamesh Dattatraya Salunkhe.",
};

export default async function PublicationsPage() {
  const store = await readStore();

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Scholarly Record"
        title="Publications & Intellectual Property"
        description="Find journal articles, patent publications, and magazine articles by title, venue, topic, or DOI."
        breadcrumbs={[{ label: "Publications" }]}
      />
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <PublicationsIndex
          publications={sortPublished(store.publications)}
          detailed
        />
      </div>
    </div>
  );
}
