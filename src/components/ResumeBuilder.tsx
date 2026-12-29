"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  FileText,
  Printer,
  RotateCcw,
} from "lucide-react";
import type {
  Activity,
  Certification,
  Education,
  Experience,
  Profile,
  Publication,
  ResearchProject,
  ResumeSectionKey,
  ResumeVersion,
  Skill,
  TechProject,
} from "@/types/portfolio";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateRange } from "@/lib/utils";
import { sanitizeHref } from "@/lib/validation";

const SECTION_LABELS: Record<ResumeSectionKey, string> = {
  summary: "Professional Summary",
  experience: "Experience",
  education: "Education",
  research: "Research Projects",
  publications: "Publications & IP",
  certifications: "Certifications",
  skills: "Skills & Competencies",
  projects: "Binary Builds Projects",
  activities: "Volunteering & Leadership",
};

interface ResumeBuilderProps {
  profile: Profile;
  versions: ResumeVersion[];
  experiences: Experience[];
  education: Education[];
  researchProjects: ResearchProject[];
  publications: Publication[];
  certifications: Certification[];
  skills: Skill[];
  techProjects: TechProject[];
  activities: Activity[];
}

export function ResumeBuilder({
  profile,
  versions,
  experiences,
  education,
  researchProjects,
  publications,
  certifications,
  skills,
  techProjects,
  activities,
}: ResumeBuilderProps) {
  const defaultVersion =
    versions.find((v) => v.isDefault) ?? versions[0];

  const [selectedId, setSelectedId] = useState(defaultVersion?.id ?? "");
  const [sectionOrder, setSectionOrder] = useState<ResumeSectionKey[]>(
    defaultVersion?.sectionOrder ?? [
      "summary",
      "experience",
      "education",
      "publications",
      "research",
      "certifications",
      "skills",
      "projects",
      "activities",
    ]
  );
  const [hiddenSections, setHiddenSections] = useState<ResumeSectionKey[]>(
    defaultVersion?.hiddenSections ?? []
  );

  const activeVersion = useMemo(
    () => versions.find((v) => v.id === selectedId) ?? defaultVersion,
    [versions, selectedId, defaultVersion]
  );

  const selectVersion = (v: ResumeVersion) => {
    setSelectedId(v.id);
    setSectionOrder(v.sectionOrder);
    setHiddenSections(v.hiddenSections);
  };

  const toggleSection = (key: ResumeSectionKey) => {
    setHiddenSections((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sectionOrder.length) return;
    const next = [...sectionOrder];
    [next[index], next[target]] = [next[target], next[index]];
    setSectionOrder(next);
  };

  const resetCurrent = () => {
    if (activeVersion) selectVersion(activeVersion);
  };

  const uploadedPdf = sanitizeHref(activeVersion?.uploadedPdfUrl);

  const renderSection = (key: ResumeSectionKey) => {
    switch (key) {
      case "summary":
        return (
          <section key={key} className="space-y-2">
            <h3 className="border-b border-[var(--border-strong)] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Professional Summary
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {activeVersion?.summaryOverride || profile.bioShort}
            </p>
          </section>
        );
      case "experience":
        return (
          <section key={key} className="space-y-3">
            <h3 className="border-b border-[var(--border-strong)] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Professional Experience
            </h3>
            <div className="space-y-4">
              {experiences.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                      {exp.role} — {exp.organization}
                    </h4>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatDateRange(exp.startDate, exp.endDate)} · {exp.location}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {exp.summary}
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {exp.highlights.slice(0, 4).map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      case "education":
        return (
          <section key={key} className="space-y-3">
            <h3 className="border-b border-[var(--border-strong)] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Education
            </h3>
            <div className="space-y-2.5">
              {education.map((edu) => (
                <div
                  key={edu.id}
                  className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {edu.degree} – {edu.field}
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {" "}
                      · {edu.institution}
                      {edu.university ? ` (${edu.university})` : ""}
                    </span>
                  </div>
                  <span className="text-[var(--text-muted)]">
                    {edu.startDate}–{edu.endDate} · {edu.resultLabel}
                    {edu.cgpaVerified && edu.cgpa ? ` (CGPA: ${edu.cgpa})` : ""}
                  </span>
                </div>
              ))}
            </div>
          </section>
        );
      case "publications":
        return (
          <section key={key} className="space-y-2.5">
            <h3 className="border-b border-[var(--border-strong)] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Publications &amp; Intellectual Property
            </h3>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              {publications.map((pub) => (
                <li key={pub.id}>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {pub.title}
                  </span>{" "}
                  — {pub.venue} ({pub.publicationDate})
                  {pub.authorRole ? ` · ${pub.authorRole}` : ""}
                  {pub.doi ? ` · DOI: ${pub.doi}` : ""}
                  {pub.category === "patent" ? " · [Patent Publication]" : ""}
                </li>
              ))}
            </ul>
          </section>
        );
      case "research":
        return (
          <section key={key} className="space-y-2.5">
            <h3 className="border-b border-[var(--border-strong)] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Research Projects
            </h3>
            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
              {researchProjects.map((r) => (
                <li key={r.id}>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {r.title}
                  </span>{" "}
                  — {r.period}
                </li>
              ))}
            </ul>
          </section>
        );
      case "certifications":
        return (
          <section key={key} className="space-y-2">
            <h3 className="border-b border-[var(--border-strong)] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Certifications &amp; Registration
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {certifications.map((c) => c.title).join(" · ")}
            </p>
          </section>
        );
      case "skills": {
        const filtered =
          activeVersion && activeVersion.variant !== "complete"
            ? skills.filter(
                (s) =>
                  s.domains.includes(activeVersion.variant) ||
                  s.proficiency === "Core"
              )
            : skills;
        return (
          <section key={key} className="space-y-2">
            <h3 className="border-b border-[var(--border-strong)] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Key Competencies
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {filtered.map((s) => s.name).join(" · ")}
            </p>
          </section>
        );
      }
      case "projects":
        return (
          <section key={key} className="space-y-2">
            <h3 className="border-b border-[var(--border-strong)] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Technology Projects (Binary Builds)
            </h3>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              {techProjects.map((p) => (
                <li key={p.id}>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {p.name}
                  </span>{" "}
                  ({p.status}) — {p.tagline}
                </li>
              ))}
            </ul>
          </section>
        );
      case "activities":
        return (
          <section key={key} className="space-y-2">
            <h3 className="border-b border-[var(--border-strong)] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Volunteering &amp; Leadership
            </h3>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              {activities.map((a) => (
                <li key={a.id}>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {a.title}
                  </span>{" "}
                  — {a.organization} ({a.period})
                </li>
              ))}
            </ul>
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls Sidebar (hidden on print) */}
        <aside className="no-print space-y-5 lg:col-span-4">
          <div className="card-surface rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Select CV Variant ({versions.length})
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              All versions pull strictly from your single verified profile.
            </p>
            <div className="mt-3 space-y-2">
              {versions.map((v) => {
                const active = v.id === activeVersion?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => selectVersion(v)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {v.name}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        v{v.versionLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card-surface rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Section Visibility &amp; Order
              </h2>
              <button
                type="button"
                onClick={resetCurrent}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            </div>
            <ul className="mt-3 space-y-1.5">
              {sectionOrder.map((key, idx) => {
                const hidden = hiddenSections.includes(key);
                return (
                  <li
                    key={key}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSection(key)}
                      className="flex flex-1 items-center gap-2 text-left"
                    >
                      {hidden ? (
                        <EyeOff className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      ) : (
                        <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                      )}
                      <span
                        className={
                          hidden
                            ? "text-[var(--text-muted)] line-through"
                            : "font-medium text-[var(--text-primary)]"
                        }
                      >
                        {SECTION_LABELS[key]}
                      </span>
                    </button>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${SECTION_LABELS[key]} up`}
                        className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === sectionOrder.length - 1}
                        aria-label={`Move ${SECTION_LABELS[key]} down`}
                        className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-on)] transition hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Save ATS-Friendly PDF
            </button>
            {uploadedPdf && (
              <a
                href={uploadedPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Uploaded PDF
              </a>
            )}
          </div>
        </aside>

        {/* Live Resume Preview Sheet */}
        <div className="lg:col-span-8">
          <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Previewing: <strong className="text-[var(--text-primary)]">{activeVersion?.name}</strong>
            </span>
            <StatusBadge>ATS-Friendly Layout</StatusBadge>
          </div>

          <article className="resume-sheet card-surface rounded-3xl p-7 sm:p-10">
            <header className="border-b border-[var(--border-strong)] pb-5">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {profile.fullName}
              </h2>
              <p className="mt-1 text-sm font-medium text-[var(--accent)]">
                {profile.designation} · {profile.organization}
              </p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                {profile.location} · {profile.email} · {profile.linkedinUrl}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Languages: {profile.languages.map((l) => l.language).join(", ")} ·{" "}
                {profile.highestQualification}
              </p>
            </header>

            <div className="mt-6 space-y-6">
              {sectionOrder
                .filter((k) => !hiddenSections.includes(k))
                .map((key) => renderSection(key))}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
