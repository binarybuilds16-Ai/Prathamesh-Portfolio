"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import Link from "next/link";

const SCREENS = [
  {
    id: "board",
    sayTitle: "Clinical ops, running with precision.",
    sayBody:
      "Scroll through the live command view of Prathamesh’s verified work across clinical research, quality governance, publications, and Binary Builds.",
    accent: "#1f4fd8",
    screenTitle: "Today",
    badge: "Bliss GVS · Mumbai",
    items: [
      { title: "BA/BE Study Coordination", meta: "Clinical Operations" },
      { title: "Protocol / ICF / CRF Review", meta: "Documentation" },
      { title: "CRO Milestone Tracking", meta: "Coordination" },
      { title: "TMF & Audit Readiness", meta: "ICH-GCP Aligned" },
    ],
  },
  {
    id: "checks",
    sayTitle: "Checked before it ships.",
    sayBody:
      "Grounded in M.Pharm Pharmaceutical Quality Assurance (First Class with Distinction) and Piramal Pharma GMP/SOP/CAPA exposure.",
    accent: "#12754a",
    screenTitle: "Quality Gate",
    badge: "GMP & ICH-GCP",
    checks: [
      "ICH-GCP E6(R3) Master Class",
      "Registered Pharmacist",
      "ALCOA+ Data Integrity focus",
      "SOP & CAPA workflow discipline",
    ],
  },
  {
    id: "papers",
    sayTitle: "Published, peer-reviewed, deduplicated.",
    sayBody:
      "5 verified records across journals, a patent office publication, and BVCPK TechMag — with DOI 10.5281/zenodo.18749504.",
    accent: "#6a35c4",
    screenTitle: "Publications",
    badge: "5 Unique Entries",
    items: [
      { title: "Data Integrity in Pharma Mfg.", meta: "IJPS · First & Corresponding · 2026" },
      { title: "QbD in Green Nanoparticles", meta: "J. Pharm. Sci. · 2026" },
      { title: "Cellulose Recovery (Paper 1)", meta: "AJBS · 2024" },
      { title: "Patent Office Pub. (Paper 2)", meta: "Published · May 2024" },
    ],
  },
  {
    id: "builds",
    sayTitle: "Then built into real tools.",
    sayBody:
      "Binary Builds — Think. Build. Evolve. Seven independent software concepts and active products.",
    accent: "#a60614",
    screenTitle: "Binary Builds",
    badge: "7 Initiatives",
    items: [
      { title: "RegIntel", meta: "In Progress · Pharma Tech" },
      { title: "ResumeCraft AI", meta: "In Progress · Career" },
      { title: "FlowCalc", meta: "In Progress · Utility" },
      { title: "Doc Scanner: PDF Suite", meta: "In Progress · Productivity" },
    ],
  },
];

export function DeviceScrollStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = track.getBoundingClientRect();
      const max = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / max));
      const idx = Math.min(SCREENS.length - 1, Math.floor(p * SCREENS.length));
      setActive((prev) => (prev === idx ? prev : idx));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const current = SCREENS[active] ?? SCREENS[0];

  return (
    <section
      ref={trackRef}
      className="demo-track border-y border-[var(--border)] bg-[var(--alt)]"
      aria-label="Interactive career command center"
    >
      <div className="demo-stick">
        <div className="editorial-wrap grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          {/* Katran-style floating callout card */}
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {SCREENS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active === i
                      ? "text-white"
                      : "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)]"
                  }`}
                  style={active === i ? { backgroundColor: s.accent } : undefined}
                >
                  0{i + 1} · {s.screenTitle}
                </button>
              ))}
            </div>

            <div className="rounded-[26px] bg-[var(--surface)] p-7 sm:p-9 border border-[var(--border)]">
              <span
                className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: current.accent }}
              >
                {current.badge}
              </span>
              <h2 className="font-display mt-3 text-[clamp(1.9rem,3.6vw,3rem)] text-[var(--text-primary)]">
                {current.sayTitle}
              </h2>
              <p className="mt-4 text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
                {current.sayBody}
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  href="/resume"
                  className="editorial-btn text-white border-transparent"
                  style={{ backgroundColor: current.accent }}
                >
                  Open Interactive CV
                  <ArrowRight className="btn-arrow h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Katran-style sticky phone frame */}
          <div className="flex justify-center">
            <div className="phone-frame" aria-live="polite">
              {/* Top notch pill */}
              <div className="absolute left-1/2 top-2.5 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-[#101322]" />

              {SCREENS.map((s, i) => (
                <div
                  key={s.id}
                  data-on={active === i}
                  className="phone-scr flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        {s.badge}
                      </span>
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: s.accent }}
                      />
                    </div>
                    <h3 className="font-display mt-2 text-[2rem] text-[var(--text-primary)]">
                      {s.screenTitle}
                    </h3>

                    {"checks" in s && s.checks ? (
                      <ul className="mt-5 grid gap-2.5">
                        {s.checks.map((c) => (
                          <li
                            key={c}
                            className="flex items-center gap-2.5 rounded-2xl bg-[var(--surface)] px-4 py-3.5 text-sm font-medium text-[var(--text-primary)] border border-[var(--border)]"
                          >
                            <Check
                              className="h-4 w-4 shrink-0"
                              style={{ color: s.accent }}
                              aria-hidden="true"
                            />
                            {c}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <ul className="mt-5 grid gap-2.5">
                        {s.items?.map((item) => (
                          <li
                            key={item.title}
                            className="rounded-2xl bg-[var(--surface)] px-4 py-3.5 border border-[var(--border)]"
                          >
                            <p className="text-sm font-semibold leading-snug text-[var(--text-primary)]">
                              {item.title}
                            </p>
                            <span
                              className="mt-1 block text-xs font-semibold"
                              style={{ color: s.accent }}
                            >
                              {item.meta}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono-label text-[10px] text-[var(--text-muted)]">
                    <span>Prathamesh Salunkhe</span>
                    <span>0{i + 1}/04</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
