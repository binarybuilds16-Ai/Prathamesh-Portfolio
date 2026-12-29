"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Layers } from "lucide-react";
import type { Profile } from "@/types/portfolio";
import { MolecularScene } from "@/components/MolecularScene";

type AccentMode = "clinical" | "qa" | "research" | "builds";

const CAPABILITIES: Array<{
  id: AccentMode;
  label: string;
  accentHex: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  tags: string[];
}> = [
  {
    id: "clinical",
    label: "Clinical Research",
    accentHex: "#0066cc",
    eyebrow: "01 · Operations",
    title: "BA/BE coordination grounded in ICH-GCP.",
    description:
      "Bliss GVS Pharma Ltd. — protocol, ICF & CRF review, CRO coordination, TMF readiness, clinical monitoring support, and audit preparedness.",
    href: "/experience",
    cta: "View experience",
    tags: ["ICH-GCP E6(R3)", "BA/BE Studies", "TMF"],
  },
  {
    id: "qa",
    label: "Quality Assurance",
    accentHex: "#0f766e",
    eyebrow: "02 · Governance",
    title: "Data integrity & Quality-by-Design systems.",
    description:
      "M.Pharm in Pharmaceutical Quality Assurance (Distinction) with Piramal Pharma GMP/SOP/CAPA exposure and peer-reviewed writing on global regulatory frameworks.",
    href: "/publications",
    cta: "View publications",
    tags: ["GMP", "CAPA", "Data Integrity"],
  },
  {
    id: "research",
    label: "Research",
    accentHex: "#4338ca",
    eyebrow: "03 · Science",
    title: "Eco-friendly nanotechnology & biomass recovery.",
    description:
      "Academic research spanning mucilage-mediated ZnO nanoparticles, cauliflower discard cellulose recovery, and topical antifungal formulation evaluation.",
    href: "/research",
    cta: "Explore research",
    tags: ["QbD", "Green Nano", "3 Projects"],
  },
  {
    id: "builds",
    label: "Binary Builds",
    accentHex: "#b45309",
    eyebrow: "04 · Technology",
    title: "Think. Build. Evolve.",
    description:
      "Independent digital product portfolio including RegIntel, ResumeCraft AI, FlowCalc, One Complaint, Doc Scanner: PDF Suite, and interactive concepts.",
    href: "/ventures",
    cta: "Visit Binary Builds",
    tags: ["7 Initiatives", "Web & Tools", "Independent"],
  },
];

const BEAT_COUNT = 4;

interface HeroRunwayProps {
  profile: Profile;
  researchCount: number;
  publicationsCount: number;
  projectsCount: number;
}

function computeBeatVars(progress: number, beatIndex: number) {
  const seg = 1 / BEAT_COUNT;
  const center = beatIndex * seg + seg * 0.5;
  const dist = Math.abs(progress - center);
  const fadeHalf = seg * 0.62;
  const rawOpacity = Math.max(0, 1 - Math.max(0, dist - seg * 0.2) / (fadeHalf * 0.8));
  const opacity = beatIndex === 0 && progress < seg * 0.35 ? 1 : beatIndex === BEAT_COUNT - 1 && progress > 1 - seg * 0.35 ? 1 : rawOpacity;
  const y = (progress - center) * -120;
  const wipe = Math.min(100, Math.max(0, (1 - Math.min(1, opacity * 1.15)) * 100));
  return { opacity, y, wipe };
}

export function HeroRunway({
  profile,
  researchCount,
  publicationsCount,
  projectsCount,
}: HeroRunwayProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const beatRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stackRef = useRef<HTMLDivElement>(null);
  const [activeBeat, setActiveBeat] = useState(0);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<AccentMode>("clinical");

  const activeCap = CAPABILITIES.find((c) => c.id === mode) ?? CAPABILITIES[0];

  useEffect(() => {
    document.documentElement.dataset.accentMode = mode;
    return () => {
      delete document.documentElement.dataset.accentMode;
    };
  }, [mode]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / maxScroll));
      setProgress(p);

      const nextBeat = Math.min(BEAT_COUNT - 1, Math.floor(p * BEAT_COUNT));
      setActiveBeat((prev) => (prev === nextBeat ? prev : nextBeat));

      beatRefs.current.forEach((el, idx) => {
        if (!el) return;
        const { opacity, y, wipe } = computeBeatVars(p, idx);
        el.style.setProperty("--beat-opacity", opacity.toFixed(3));
        el.style.setProperty("--beat-y", `${y.toFixed(1)}px`);
        el.style.setProperty("--wipe", `${wipe.toFixed(1)}%`);
      });

      if (stackRef.current) {
        // Beat 3 spans progress 0.50 -> 0.75
        const local = Math.min(1, Math.max(0, (p - 0.42) / 0.34));
        const spread = 8 + Math.sin(local * Math.PI) * 44;
        const rx = (local - 0.5) * -10;
        const ry = (local - 0.5) * 14;
        stackRef.current.style.setProperty("--layer-spread", `${spread.toFixed(1)}px`);
        stackRef.current.style.setProperty("--stack-rx", `${rx.toFixed(1)}deg`);
        stackRef.current.style.setProperty("--stack-ry", `${ry.toFixed(1)}deg`);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToBeat = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(BEAT_COUNT - 1, index));
    const targetProgress = (clamped + 0.5) / BEAT_COUNT;
    const rect = track.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const maxScroll = Math.max(0, rect.height - window.innerHeight);
    window.scrollTo({
      top: docTop + maxScroll * targetProgress,
      behavior: "smooth",
    });
  };

  const setInert = (isActive: boolean) =>
    isActive ? undefined : ({ inert: "" } as Record<string, string>);

  const onPointerMoveSpot = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--spot-x", `${x.toFixed(1)}%`);
    el.style.setProperty("--spot-y", `${y.toFixed(1)}%`);
  };

  return (
    <div ref={trackRef} className="runway-track border-b border-[var(--border)]">
      <div
        className="runway-sticky"
        onPointerMove={onPointerMoveSpot}
      >
        {/* Subtle clinical precision grid & ambient pointer spotlight */}
        <div
          aria-hidden="true"
          className="precision-grid pointer-events-none absolute inset-0 opacity-65"
        />
        <div
          aria-hidden="true"
          className="hero-spotlight pointer-events-none absolute inset-0"
        />
        <div className="editorial-wrap relative z-10 h-full w-full">
          {/* Beat 1: Left text, Right real studio portrait */}
          <div
            ref={(el) => {
              beatRefs.current[0] = el;
            }}
            data-active={activeBeat === 0}
            className="runway-beat px-[clamp(18px,5vw,48px)]"
            style={{ "--beat-opacity": 1, "--beat-y": "0px", "--wipe": "0%" } as React.CSSProperties}
            {...setInert(activeBeat === 0)}
          >
            <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-10 md:grid-cols-[1.35fr_1fr] md:gap-12">
              <div>
                <p className="font-mono-label text-[12px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  01 / {profile.designation} · {profile.organization}
                </p>
                <h1 className="font-display mt-3 text-[clamp(2.8rem,7vw,5.1rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[var(--text-primary)]">
                  Prathamesh{" "}
                  <em className="italic text-[var(--accent)]">Salunkhe</em>
                </h1>
                <p className="mt-5 max-w-[34em] text-[1.08rem] leading-relaxed text-[var(--text-secondary)]">
                  Clinical research trainee, M.Pharm in Pharmaceutical Quality
                  Assurance, researcher, and builder of Binary Builds. Based in
                  Mumbai.
                </p>
                <div className="mt-7 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => jumpToBeat(1)}
                    className="editorial-btn editorial-btn-main"
                  >
                    Scroll the story
                    <ArrowRight className="btn-arrow h-4 w-4" aria-hidden="true" />
                  </button>
                  <Link href="/resume" className="editorial-btn">
                    Interactive Résumé
                  </Link>
                  <a href="#contact" className="editorial-btn">
                    Contact
                  </a>
                </div>
              </div>

              <div className="badge-tilt mx-auto w-full max-w-[290px] md:max-w-[340px]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--alt)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={profile.portraitUrl || "/assets/prathamesh-portrait.jpg"}
                    alt={profile.portraitAlt}
                    className="h-full w-full object-cover object-top"
                    fetchPriority="high"
                  />
                </div>
                <p className="font-mono-label mt-3 text-center text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  Science · Research · Technology · Impact
                </p>
              </div>
            </div>
          </div>

          {/* Beat 2: Left interactive 3D WebGL2 sculpture, Right text */}
          <div
            ref={(el) => {
              beatRefs.current[1] = el;
            }}
            data-active={activeBeat === 1}
            className="runway-beat px-[clamp(18px,5vw,48px)]"
            {...setInert(activeBeat === 1)}
          >
            <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-8 md:grid-cols-[1fr_1.2fr] md:gap-12">
              <div className="order-2 md:order-1">
                <MolecularScene
                  accentHex={activeCap.accentHex}
                  active={activeBeat === 1}
                  progress={progress}
                />
                <p className="font-mono-label mt-2 text-center text-[11px] text-[var(--text-muted)]">
                  Drag to rotate · WebGL2 pauses off-screen
                </p>
              </div>

              <div className="order-1 md:order-2">
                <p className="font-mono-label text-[12px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  02 / Clinical &amp; Molecular Discipline
                </p>
                <h2 className="font-display mt-3 text-[clamp(2.1rem,5vw,3.6rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[var(--text-primary)]">
                  Built on{" "}
                  <em className="wipe-accent italic text-[var(--accent)]">
                    precision
                  </em>{" "}
                  and{" "}
                  <em className="wipe-accent italic text-[var(--accent)]">
                    integrity.
                  </em>
                </h2>
                <p className="mt-4 max-w-[36em] text-[1rem] leading-relaxed text-[var(--text-secondary)]">
                  From BA/BE study coordination and TMF readiness at Bliss GVS
                  Pharma Ltd. to green nanoparticle research and ALCOA+ data
                  integrity writing—every deliverable rests on verifiable
                  evidence.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="editorial-chip font-mono-label text-[12px]">
                    {researchCount} Research Projects
                  </span>
                  <span className="editorial-chip font-mono-label text-[12px]">
                    {publicationsCount} Publications &amp; IP
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Beat 3: Left text, Right CSS 3D preserve-3d layered architecture stack */}
          <div
            ref={(el) => {
              beatRefs.current[2] = el;
            }}
            data-active={activeBeat === 2}
            className="runway-beat px-[clamp(18px,5vw,48px)]"
            {...setInert(activeBeat === 2)}
          >
            <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-10 md:grid-cols-[1.15fr_1fr] md:gap-12">
              <div>
                <p className="font-mono-label text-[12px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  03 / Layered Architecture
                </p>
                <h2 className="font-display mt-3 text-[clamp(2.1rem,5vw,3.6rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[var(--text-primary)]">
                  Three layers, one{" "}
                  <em className="wipe-accent italic text-[var(--accent)]">
                    unified
                  </em>{" "}
                  practice.
                </h2>
                <p className="mt-4 max-w-[36em] text-[1rem] leading-relaxed text-[var(--text-secondary)]">
                  Clinical execution, pharmaceutical quality governance, and
                  independent software building under Binary Builds reinforce
                  each other as a single lifelong system.
                </p>
              </div>

              <div className="stack-3d-scene flex items-center justify-center py-6">
                <div ref={stackRef} className="stack-3d-group">
                  <div className="stack-3d-layer stack-3d-layer-1">
                    <span className="font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      Layer 01 · Foundation
                    </span>
                    <div>
                      <p className="text-base font-semibold text-[var(--text-primary)]">
                        Quality &amp; Regulatory
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        GMP · CAPA · Data Integrity · QbD
                      </p>
                    </div>
                  </div>
                  <div className="stack-3d-layer stack-3d-layer-2">
                    <span className="font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      Layer 02 · Execution
                    </span>
                    <div>
                      <p className="text-base font-semibold text-[var(--text-primary)]">
                        Clinical Operations
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        BA/BE · CRO · Protocol/ICF/CRF · TMF
                      </p>
                    </div>
                  </div>
                  <div className="stack-3d-layer stack-3d-layer-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--accent)]">
                        Layer 03 · Build
                      </span>
                      <Layers className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-[var(--text-primary)]">
                        Binary Builds
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {projectsCount} initiatives · Think. Build. Evolve.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Beat 4: Interactive Capability / Accent Token Selector */}
          <div
            ref={(el) => {
              beatRefs.current[3] = el;
            }}
            data-active={activeBeat === 3}
            className="runway-beat px-[clamp(18px,5vw,48px)]"
            {...setInert(activeBeat === 3)}
          >
            <div className="mx-auto max-w-[920px]">
              <p className="font-mono-label text-[12px] uppercase tracking-[0.14em] text-[var(--accent)]">
                04 / Interactive Focus Selector
              </p>
              <h2 className="font-display mt-3 text-[clamp(2rem,4.8vw,3.3rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--text-primary)]">
                Explore by <em className="italic text-[var(--accent)]">discipline.</em>
              </h2>

              <div
                role="tablist"
                aria-label="Select capability focus"
                className="mt-6 flex flex-wrap gap-2"
              >
                {CAPABILITIES.map((cap) => {
                  const selected = cap.id === mode;
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setMode(cap.id)}
                      className={`editorial-btn px-4 py-2 text-[13px] ${
                        selected ? "editorial-btn-main" : ""
                      }`}
                    >
                      {cap.label}
                    </button>
                  );
                })}
              </div>

              <div className="card-surface mt-6 rounded-[26px] p-6 sm:p-8">
                <p className="font-mono-label text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  {activeCap.eyebrow}
                </p>
                <h3 className="font-display mt-2 text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl">
                  {activeCap.title}
                </h3>
                <p className="mt-3 max-w-[54ch] text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {activeCap.description}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {activeCap.tags.map((t) => (
                      <span key={t} className="editorial-chip font-mono-label text-[11px]">
                        {t}
                      </span>
                    ))}
                  </div>
                  <Link href={activeCap.href} className="editorial-btn editorial-btn-main">
                    {activeCap.cta}
                    <ArrowRight className="btn-arrow h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Accessible Step Navigation Dots + Prev/Next */}
          <div className="no-print absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => jumpToBeat(activeBeat - 1)}
              disabled={activeBeat === 0}
              aria-label="Previous story step"
              className="rounded-full p-1 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] disabled:opacity-30"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1.5" aria-label="Story step progress">
              {Array.from({ length: BEAT_COUNT }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => jumpToBeat(i)}
                  aria-label={`Go to story beat ${i + 1}`}
                  aria-current={activeBeat === i ? "step" : undefined}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    activeBeat === i
                      ? "w-6 bg-[var(--accent)]"
                      : "w-1.5 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => jumpToBeat(activeBeat + 1)}
              disabled={activeBeat === BEAT_COUNT - 1}
              aria-label="Next story step"
              className="rounded-full p-1 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] disabled:opacity-30"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
