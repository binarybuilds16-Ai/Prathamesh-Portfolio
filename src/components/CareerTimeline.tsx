"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, GraduationCap, HeartHandshake } from "lucide-react";

interface Milestone {
  id: string;
  year: string;
  label: string;
  title: string;
  org: string;
  period: string;
  type: "work" | "edu" | "service";
  detail: string;
  tags: string[];
  href: string;
}

const MILESTONES: Milestone[] = [
  {
    id: "m-bliss",
    year: "2026",
    label: "Bliss GVS",
    title: "Clinical Research – Trainee",
    org: "Bliss GVS Pharma Ltd. · Mumbai",
    period: "May 2026 – Present",
    type: "work",
    detail:
      "BA/BE study coordination, CRO liaison, protocol/ICF/CRF review, Trial Master File (TMF) readiness, clinical monitoring support, regulatory documentation, ICH-GCP, and audit preparedness.",
    tags: ["BA/BE", "CRO", "ICH-GCP", "TMF"],
    href: "/experience",
  },
  {
    id: "m-mpharm",
    year: "2024–26",
    label: "M.Pharm QA",
    title: "M.Pharm – Pharmaceutical Quality Assurance",
    org: "Bharati Vidyapeeth College of Pharmacy, Kolhapur",
    period: "Dec 2024 – Jul 2026 · First Class with Distinction",
    type: "edu",
    detail:
      "Highest academic qualification. Research focused on eco-friendly mucilage-mediated ZnO nanoparticles, Quality-by-Design perspectives, and pharmaceutical data integrity.",
    tags: ["Highest Qualification", "Distinction", "QbD"],
    href: "/education",
  },
  {
    id: "m-climed",
    year: "2024",
    label: "CliMed",
    title: "PDP Internship",
    org: "CliMed Academy (CliMed.Edu)",
    period: "Jul 2024 – Dec 2024",
    type: "work",
    detail:
      "Structured training in clinical research fundamentals, regulatory research methodology, biostatistics with SPSS, scientific reporting, and research ethics.",
    tags: ["SPSS", "Research Ethics", "Methodology"],
    href: "/experience",
  },
  {
    id: "m-piramal",
    year: "2023",
    label: "Piramal",
    title: "On-Site Training Internship",
    org: "Piramal Pharma Ltd. · Mahad",
    period: "Jun 2023 – Jul 2023",
    type: "work",
    detail:
      "Hands-on exposure to cGMP pharmaceutical manufacturing, QA documentation, Standard Operating Procedures (SOPs), CAPA workflows, and site inspection orientation.",
    tags: ["GMP", "SOPs", "CAPA"],
    href: "/experience",
  },
  {
    id: "m-nss",
    year: "2021–23",
    label: "NSS",
    title: "National Service Scheme Volunteer",
    org: "Govindrao Nikam College of Pharmacy, Sawarde",
    period: "Feb 2021 – Jun 2023",
    type: "service",
    detail:
      "Over two years of active student volunteering in community outreach, public awareness drives, and social responsibility initiatives.",
    tags: ["Community", "Leadership"],
    href: "/volunteering",
  },
  {
    id: "m-bpharm",
    year: "2020–24",
    label: "B.Pharm",
    title: "Bachelor of Pharmacy",
    org: "Govindrao Nikam College of Pharmacy, Sawarde · Mumbai University",
    period: "Jul 2020 – May 2024 · First Class",
    type: "edu",
    detail:
      "Undergraduate foundation in pharmaceutics, pharmacology, and quality science. Completed cellulose recovery research leading to both a journal article and a patent office publication.",
    tags: ["First Class", "Mumbai University"],
    href: "/education",
  },
];

export function CareerTimeline() {
  const [selectedId, setSelectedId] = useState(MILESTONES[0].id);
  const active = MILESTONES.find((m) => m.id === selectedId) ?? MILESTONES[0];

  const Icon =
    active.type === "work"
      ? Briefcase
      : active.type === "service"
        ? HeartHandshake
        : GraduationCap;

  return (
    <div className="space-y-6">
      {/* Horizontal interactive milestone track */}
      <div className="no-scrollbar overflow-x-auto pb-2">
        <div className="relative flex min-w-[540px] items-start justify-between gap-2 pt-3">
          <div
            aria-hidden="true"
            className="absolute left-4 right-4 top-[19px] h-px bg-[var(--border-strong)]"
          />
          {MILESTONES.map((m) => {
            const isActive = m.id === selectedId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className="group relative z-10 flex flex-1 flex-col items-center gap-2 rounded-md text-center"
                aria-pressed={isActive}
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full border-2 transition-[transform,scale,background-color,border-color,box-shadow] duration-300 ${
                    isActive
                      ? "scale-125 border-[var(--accent)] bg-[var(--accent)] ring-4 ring-[var(--accent-soft)]"
                      : "border-[var(--border-strong)] bg-[var(--bg)] group-hover:border-[var(--accent)]"
                  }`}
                />
                <span
                  className={`font-mono-label text-[10px] tracking-[0.06em] transition-colors ${
                    isActive ? "font-semibold text-[var(--accent)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  {m.year}
                </span>
                <span
                  className={`text-xs transition-colors ${
                    isActive
                      ? "font-semibold text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
                  }`}
                >
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active detail panel */}
      <div className="card-surface rounded-[24px] p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono-label text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">
                {active.period}
              </p>
              <h3 className="mt-1 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                {active.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">{active.org}</p>
            </div>
          </div>
          <Link
            href={active.href}
            className="editorial-btn px-3.5 py-1.5 text-xs"
          >
            View details
            <ArrowRight className="btn-arrow h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          {active.detail}
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {active.tags.map((tag) => (
            <span key={tag} className="editorial-chip font-mono-label text-[11px]">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
