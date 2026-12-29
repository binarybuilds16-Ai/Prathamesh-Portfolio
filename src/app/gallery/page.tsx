import type { Metadata } from "next";
import { Camera, MapPin } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Organized personal, academic, research, and travel photography gallery for Prathamesh Dattatraya Salunkhe.",
};

export default async function GalleryPage() {
  const store = await readStore();
  const items = sortPublished(store.galleryItems);

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Photographs"
        title="Personal & Professional Gallery"
        description="Organized space for verified professional portraits, academic milestones, approved research photographs, and personal travel photography. Only user-provided photographs are displayed."
        breadcrumbs={[{ label: "Gallery" }]}
      />

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <figure
              key={item.id}
              className="card-surface overflow-hidden rounded-3xl"
            >
              {item.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.imageUrl}
                  alt={item.altText}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] flex-col items-center justify-center bg-[var(--surface-subtle)] p-6 text-center">
                  <Camera
                    className="h-8 w-8 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 text-xs font-medium text-[var(--text-secondary)]">
                    Awaiting user upload via /admin
                  </p>
                </div>
              )}
              <figcaption className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge>{item.category}</StatusBadge>
                  {item.location && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {item.location}
                    </span>
                  )}
                </div>
                <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.caption}
                  </p>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
