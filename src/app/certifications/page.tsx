import type { Metadata } from "next";
import { ArrowUpRight, Award, FileText } from "lucide-react";
import { readStore, sortPublished } from "@/lib/cms-store";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { sanitizeHref } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Certifications",
  description:
    "Verified certifications, Pharmacist registration, ICH-GCP, GMP, ISO 9001, TQM, and AI training records.",
};

export default async function CertificationsPage() {
  const store = await readStore();
  const certifications = sortPublished(store.certifications);

  const grouped = certifications.reduce<Record<string, typeof certifications>>(
    (acc, cert) => {
      acc[cert.category] = acc[cert.category] ?? [];
      acc[cert.category].push(cert);
      return acc;
    },
    {}
  );

  return (
    <div className="pb-14">
      <PageHeader
        eyebrow="Credentials & Training"
        title="Certifications & Registration"
        description="Verified certifications and professional training records. Credential numbers, issuing dates, and verification links are shown only after verification and upload via the Admin Dashboard."
        breadcrumbs={[{ label: "Certifications" }]}
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
        {Object.entries(grouped).map(([category, items]) => (
          <section key={category}>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {category}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((cert) => {
                const verifyUrl = sanitizeHref(cert.verificationUrl);
                const docUrl = sanitizeHref(cert.documentUrl);
                return (
                  <article
                    key={cert.id}
                    className="card-surface flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <Award
                            className="h-5 w-5 shrink-0 text-[var(--accent)]"
                            aria-hidden="true"
                          />
                          <h3 className="text-base font-semibold text-[var(--text-primary)]">
                            {cert.title}
                          </h3>
                        </div>
                        {cert.issueDate && <StatusBadge>{cert.issueDate}</StatusBadge>}
                      </div>

                      {cert.issuer && (
                        <p className="mt-1.5 pl-7 text-xs font-medium text-[var(--text-secondary)]">
                          Issued by {cert.issuer}
                        </p>
                      )}
                      {cert.summary && (
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {cert.summary}
                        </p>
                      )}
                    </div>

                    {(cert.credentialId || verifyUrl || docUrl) && (
                      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-3 text-xs">
                        {cert.credentialId && (
                          <span className="font-mono text-[var(--text-muted)]">
                            ID: {cert.credentialId}
                          </span>
                        )}
                        {verifyUrl && (
                          <a
                            href={verifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                          >
                            Verify
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        {docUrl && (
                          <a
                            href={docUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            Document
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
