import type { Metadata } from "next";
import { ArrowUpRight, Linkedin, Mail, MapPin, ShieldCheck } from "lucide-react";
import { readStore } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with Prathamesh Dattatraya Salunkhe for clinical research, quality assurance, scientific research, or Binary Builds enquiries.",
};

export default async function ContactPage() {
  const { profile } = await readStore();

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Get in Touch"
        title="Contact"
        description="For professional opportunities, research collaborations, or Binary Builds enquiries, use the form below or reach out via professional email or LinkedIn."
        breadcrumbs={[{ label: "Contact" }]}
      />

      <section className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="card-surface rounded-2xl p-6">
            <Mail className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              Professional Email
            </h2>
            <a
              href={`mailto:${profile.email}`}
              className="mt-1 block break-all text-sm text-[var(--accent)] hover:underline"
            >
              {profile.email}
            </a>
          </div>

          <div className="card-surface rounded-2xl p-6">
            <Linkedin className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              LinkedIn
            </h2>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-sm text-[var(--accent)] hover:underline"
            >
              salunkheprathamesh80
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="card-surface rounded-2xl p-6">
            <MapPin className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              Location
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {profile.location}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Hometown: {profile.hometown}
            </p>
          </div>

          <div className="card-surface rounded-2xl p-5">
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]"
                aria-hidden="true"
              />
              <span>
                Residential address and private phone number are intentionally
                omitted for privacy.
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
