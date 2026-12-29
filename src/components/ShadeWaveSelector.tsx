"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const SHADES = [
  {
    id: "cobalt",
    label: "Clinical Cobalt",
    hex: "#1f4fd8",
    title: ["Run it", "right."],
    lead: "BA/BE coordination, CRO alignment, protocol/ICF/CRF review, TMF discipline, and ICH-GCP audit readiness.",
    facts: [
      "Bliss GVS Pharma Ltd. · Mumbai (May 2026 – Present)",
      "CliMed Academy PDP Internship (Jul – Dec 2024)",
      "ICH-GCP & ICH-GCP E6(R3) Master Class",
      "Protocol, ICF & CRF review experience",
    ],
    href: "/experience",
    cta: "See experience",
  },
  {
    id: "emerald",
    label: "Quality Emerald",
    hex: "#12754a",
    title: ["Zero", "shortcuts."],
    lead: "M.Pharm – Pharmaceutical Quality Assurance (Distinction) grounded in GMP, SOPs, CAPA, and ALCOA+ data integrity.",
    facts: [
      "M.Pharm QA · First Class with Distinction",
      "Piramal Pharma Ltd. On-Site Training (Mahad)",
      "IJPS First & Corresponding Author · Data Integrity",
      "ISO 9001 QMS & Total Quality Management",
    ],
    href: "/publications",
    cta: "Read publications",
  },
  {
    id: "violet",
    label: "Research Violet",
    hex: "#6a35c4",
    title: ["Green", "science."],
    lead: "Eco-friendly nanoparticle fabrication, sustainable cellulose recovery, and Quality-by-Design perspectives.",
    facts: [
      "Mucilage-Mediated ZnO Nanoparticles (M.Pharm)",
      "Cellulose Recovery from Cauliflower Discards",
      "Comparative Study of Marketed Antifungal Creams",
      "Findings kept private until explicitly approved",
    ],
    href: "/research",
    cta: "Explore research",
  },
  {
    id: "crimson",
    label: "Builds Crimson",
    hex: "#a60614",
    title: ["Pick a", "build."],
    lead: "Binary Builds — Think. Build. Evolve. Seven independent digital products and game concepts built with care.",
    facts: [
      "RegIntel · Regulatory intelligence workspace",
      "ResumeCraft AI · Structured CV workflow",
      "FlowCalc & Doc Scanner: PDF Suite",
      "One Complaint · Raw Torque · Rise of Dynasties",
    ],
    href: "/ventures",
    cta: "Visit Binary Builds",
  },
];

export function ShadeWaveSelector() {
  const [idx, setIdx] = useState(0);
  const [wipeKey, setWipeKey] = useState(0);

  const active = SHADES[idx];

  const pick = (nextIdx: number) => {
    if (nextIdx === idx) return;
    setIdx(nextIdx);
    setWipeKey((k) => k + 1);
  };

  return (
    <section
      className="relative overflow-hidden text-[#f6e9dc]"
      style={{ backgroundColor: "#101322" }}
      aria-label="Pick a discipline shade"
    >
      {/* Animated organic diagonal wave wipe layer (Hot Take inspired) */}
      <div
        key={wipeKey}
        aria-hidden="true"
        className="wave-wipe-in pointer-events-none absolute inset-0"
        style={{ backgroundColor: active.hex }}
      />

      <div className="editorial-wrap relative z-10 py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-end">
          <div>
            <p className="font-mono-label text-[11px] uppercase tracking-[0.14em] text-[#f6e9dc]/80">
              Pick a lens · Wave Transition
            </p>
            <h2 className="font-display mt-3 text-[clamp(3.2rem,9vw,6.8rem)] leading-[0.9] text-[#f6e9dc]">
              {active.title[0]}
              <br />
              {active.title[1]}
            </h2>
            <p className="mt-6 max-w-[38ch] text-[1.08rem] leading-relaxed text-[#f6e9dc]/90">
              {active.lead}
            </p>

            {/* Hot Take pill swatch selector */}
            <div
              role="group"
              aria-label="Discipline colors"
              className="mt-8 flex flex-wrap gap-2.5"
            >
              {SHADES.map((s, i) => {
                const pressed = i === idx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => pick(i)}
                    className={`inline-flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                      pressed
                        ? "bg-[#f6e9dc] text-[#101322]"
                        : "bg-transparent text-[#f6e9dc] shadow-[inset_0_0_0_2px_#f6e9dc] hover:bg-[#f6e9dc]/15"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full shadow-[0_0_0_2px_#f6e9dc]"
                      style={{ backgroundColor: s.hex }}
                      aria-hidden="true"
                    />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <ul className="border-t-2 border-[#f6e9dc]/70">
              {active.facts.map((fact) => (
                <li
                  key={fact}
                  className="border-b-2 border-[#f6e9dc]/35 py-4 text-[clamp(1.05rem,1.5vw,1.35rem)] font-medium leading-snug text-[#f6e9dc]"
                >
                  {fact}
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <Link
                href={active.href}
                className="inline-flex items-center gap-2 rounded-full bg-[#f6e9dc] px-6 py-3 text-sm font-bold text-[#101322] transition hover:-translate-y-0.5"
              >
                {active.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
