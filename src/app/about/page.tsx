import type { Metadata } from "next";
import Link from "next/link";
import { Globe, Heart, MapPin, Sparkles } from "lucide-react";
import { readStore } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { PortraitFrame } from "@/components/PortraitFrame";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "About",
  description:
    "Biography, professional interests, languages, and personal passions of Prathamesh Dattatraya Salunkhe.",
};

export default async function AboutPage() {
  const { profile } = await readStore();

  return (
    <div className="pb-12">
      <PageHeader
        eyebrow="Biography"
        title={`About ${profile.displayName}`}
        description={profile.tagline}
        breadcrumbs={[{ label: "About" }]}
      />

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <PortraitFrame
              src={profile.portraitUrl}
              alt={profile.portraitAlt}
              displayName={profile.displayName}
              className="aspect-[4/5] w-full"
            />
            <div className="card-surface mt-5 space-y-3 rounded-2xl p-5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Current Location</p>
                  <p className="text-[var(--text-secondary)]">{profile.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Hometown</p>
                  <p className="text-[var(--text-secondary)]">{profile.hometown}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Highest Qualification</p>
                  <p className="text-[var(--text-secondary)]">
                    {profile.highestQualification}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-8">
            <article className="card-surface rounded-3xl p-7 sm:p-9">
              <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                Profile
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-7 text-[var(--text-secondary)]">
                {profile.bioLong.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </article>

            <div className="grid gap-5 sm:grid-cols-2">
              <article className="card-surface rounded-2xl p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <Globe className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  Languages
                </div>
                <ul className="mt-4 space-y-2.5">
                  {profile.languages.map((lang) => (
                    <li
                      key={lang.language}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="font-medium text-[var(--text-primary)]">
                        {lang.language}
                      </span>
                      <StatusBadge>{lang.proficiency}</StatusBadge>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="card-surface rounded-2xl p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <Heart className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  Personal Interests
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.interests.map((interest) => (
                    <StatusBadge key={interest} tone="neutral">
                      {interest}
                    </StatusBadge>
                  ))}
                </div>
              </article>
            </div>

            <article className="card-surface rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Professional Focus Areas
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.professionalInterests.map((item) => (
                  <StatusBadge key={item} tone="accent">
                    {item}
                  </StatusBadge>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/experience"
                  className="text-sm font-medium text-[var(--accent)] hover:underline"
                >
                  View experience →
                </Link>
                <Link
                  href="/ventures"
                  className="text-sm font-medium text-[var(--accent)] hover:underline"
                >
                  Explore Binary Builds →
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
