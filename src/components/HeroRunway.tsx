"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  FlaskConical,
  Layers3,
} from "lucide-react";
import { MolecularScene } from "@/components/MolecularScene";

const chapters = [
  "Introduction",
  "Clinical practice",
  "Research & development",
  "Explore a discipline",
];
const disciplines = [
  {
    id: "clinical",
    label: "Clinical operations",
    description:
      "BA/BE study coordination, CRO liaison, and clinical documentation.",
    href: "/experience",
    icon: Layers3,
  },
  {
    id: "research",
    label: "Pharmaceutical research",
    description:
      "Pharmaceutical quality assurance and sustainable nanomaterials, with published work available in the archive.",
    href: "/research",
    icon: FlaskConical,
  },
  {
    id: "software",
    label: "Binary Builds",
    description:
      "Independent software for regulatory intelligence, document workflows, and productivity.",
    href: "/ventures",
    icon: Boxes,
  },
] as const;

export function HeroRunway({
  displayName,
  fullName,
  designation,
  organization,
  portrait,
  portraitAlt,
}: {
  displayName: string;
  fullName: string;
  designation: string;
  organization: string;
  portrait: string;
  portraitAlt: string;
}) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const beats = useRef<Array<HTMLElement | null>>([]);
  const stepControl = useRef<HTMLButtonElement>(null);
  const current = useRef(0);
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<"flow" | "steps" | "scroll">("flow");
  const [discipline, setDiscipline] =
    useState<(typeof disciplines)[number]["id"]>("clinical");
  const selected =
    disciplines.find((item) => item.id === discipline) ?? disciplines[0];
  const DisciplineIcon = selected.icon;

  function activate(index: number) {
    if (index === current.current) return;
    if (beats.current[current.current]?.contains(document.activeElement)) {
      stepControl.current?.focus({ preventScroll: true });
    }
    current.current = index;
    setActive(index);
  }

  useEffect(() => {
    const section = track.current;
    const sticky = stage.current;
    if (!section || !sticky) return;

    const staticMode = window.matchMedia(
      "(prefers-reduced-motion: reduce), (max-height: 660px), (max-width: 360px), (max-width: 700px) and (max-height: 760px)",
    );
    const nativeTimeline =
      CSS.supports("animation-timeline", "view()") &&
      CSS.supports("animation-range", "contain 0% contain 100%") &&
      CSS.supports("view-timeline-inset", "10px");
    const orbit = sticky.querySelector<HTMLElement>(".story-orbit");
    const layers = sticky.querySelector<HTMLElement>(".story-stack");
    let frame = 0;
    let visible = false;
    let travel = 1;
    let origin = 0;
    let lastPosition = -1;
    const lastOpacity = Array<number>(chapters.length).fill(-1);

    const update = () => {
      frame = 0;
      if (staticMode.matches || !visible || document.hidden) return;
      const position = Math.max(
        0,
        Math.min(
          chapters.length - 1,
          ((window.scrollY - origin) / travel) * (chapters.length - 1),
        ),
      );
      if (position === lastPosition) return;
      const previousPosition = lastPosition;
      lastPosition = position;
      const nearest = Math.round(position);

      if (position < 0.7 || previousPosition < 0.7) {
        orbit?.style.setProperty(
          "--orbit-turn",
          `${(Math.min(0.7, position) * 33).toFixed(1)}deg`,
        );
      }
      if (position > 0.38 && position < 1.62) {
        layers?.style.setProperty(
          "--layer-spread",
          `${(28 + 38 * (1 - Math.abs(position - 1))).toFixed(1)}px`,
        );
      }

      if (!nativeTimeline) {
        beats.current.forEach((beat, index) => {
          if (!beat) return;
          const distance = index - position;
          const fade = Math.max(0, 1 - Math.abs(distance) * 1.7);
          const opacity = nearest === index ? 0.88 + fade * 0.12 : fade * 0.48;
          if (opacity === 0 && lastOpacity[index] === 0) return;
          if (opacity === 0 || lastOpacity[index] <= 0) {
            beat.toggleAttribute("data-painted", opacity > 0);
          }
          lastOpacity[index] = opacity;
          beat.style.setProperty("--beat-alpha", opacity.toFixed(3));
          if (opacity === 0) return;
          beat.style.setProperty("--beat-y", `${(distance * 34).toFixed(1)}px`);
          if (index > 0) {
            beat.style.setProperty(
              "--beat-wipe",
              `${Math.min(100, Math.max(0, distance - 0.035) * 160).toFixed(1)}%`,
            );
          }
        });
      }
      activate(nearest);
    };

    const schedule = () => {
      if (!frame && visible && !document.hidden && !staticMode.matches) {
        frame = requestAnimationFrame(update);
      }
    };
    const measure = () => {
      travel = Math.max(1, section.offsetHeight - sticky.offsetHeight);
      const top = Number.parseFloat(getComputedStyle(sticky).top) || 0;
      origin = section.getBoundingClientRect().top + window.scrollY - top;
      schedule();
    };
    const switchMode = () => {
      lastPosition = -1;
      setMode(staticMode.matches ? "steps" : "scroll");
      schedule();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      measure();
    });
    const resize = new ResizeObserver(measure);

    switchMode();
    io.observe(section);
    resize.observe(section);
    resize.observe(sticky);
    staticMode.addEventListener("change", switchMode);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", schedule);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      resize.disconnect();
      staticMode.removeEventListener("change", switchMode);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, []);

  function goTo(index: number) {
    const target = Math.max(0, Math.min(chapters.length - 1, index));
    const section = track.current;
    const sticky = stage.current;
    if (!section || !sticky || target === active) return;
    if (mode === "steps") {
      activate(target);
      return;
    }
    const travel = section.offsetHeight - sticky.offsetHeight;
    const top = parseFloat(getComputedStyle(sticky).top) || 0;
    window.scrollTo({
      top:
        window.scrollY +
        section.getBoundingClientRect().top -
        top +
        (travel * target) / (chapters.length - 1),
      behavior: "instant",
    });
  }

  function beatProps(index: number) {
    return {
      ref: (element: HTMLElement | null) => {
        beats.current[index] = element;
      },
      inert: mode !== "flow" && active !== index,
      "aria-hidden": mode !== "flow" && active !== index ? true : undefined,
      "data-active": active === index,
    };
  }

  return (
    <section
      ref={track}
      className="story-track"
      data-mode={mode}
      aria-label="Portfolio story"
    >
      <div ref={stage} className="story-stage">
        <div className="story-wrap">
          <div className="story-beats">
            <article {...beatProps(0)} className="story-beat">
              <div className="story-copy">
                <p className="story-label">
                  {designation} <span aria-hidden="true">/</span> {organization}
                </p>
                <h1 className="story-title">
                  <span className="sr-only">{fullName}</span>
                  <span aria-hidden="true">{displayName}</span>
                </h1>
                <p className="story-tagline">
                  Clinical research, pharmaceutical quality &amp; software.
                </p>
                <div className="portfolio-actions">
                  <Link
                    href="/resume"
                    className="editorial-btn editorial-btn-main"
                  >
                    View &amp; Download Résumé{" "}
                    <ArrowUpRight aria-hidden="true" size={16} />
                  </Link>
                  <a href="#selected-work" className="editorial-btn">
                    Selected work <ArrowDown aria-hidden="true" size={16} />
                  </a>
                </div>
              </div>
              <MolecularScene active={active === 0} />
            </article>

            <article
              {...beatProps(1)}
              className="story-beat story-beat-reversed"
            >
              <div className="story-copy">
                <p className="story-label">Clinical operations</p>
                <h2 className="story-title">
                  Built for <em>precision.</em>
                </h2>
                <p className="story-description">
                  At {organization}, I support BA/BE study coordination,
                  clinical documentation review, and trial master file
                  readiness.
                </p>
                <Link className="editorial-btn" href="/experience">
                  View experience <ArrowUpRight aria-hidden="true" size={16} />
                </Link>
              </div>
              <div
                className="story-stack-scene"
                aria-label="Layers of clinical work"
              >
                <div className="story-stack">
                  <div className="story-layer">
                    <Layers3 aria-hidden="true" />
                    <span>Clinical documentation</span>
                  </div>
                  <div className="story-layer">
                    <FlaskConical aria-hidden="true" />
                    <span>Study coordination</span>
                  </div>
                  <div className="story-layer">
                    <Boxes aria-hidden="true" />
                    <span>Quality assurance</span>
                  </div>
                </div>
              </div>
            </article>

            <article {...beatProps(2)} className="story-beat">
              <div className="story-copy">
                <p className="story-label">
                  Pharmaceutical research &amp; software
                </p>
                <h2 className="story-title">
                  Evidence into <em>practice.</em>
                </h2>
                <p className="story-description">
                  My M.Pharm background informs my academic research. Through
                  Binary Builds, I also develop independent software for
                  regulatory intelligence and document workflows.
                </p>
                <Link className="editorial-btn" href="/publications">
                  Browse publications{" "}
                  <ArrowUpRight aria-hidden="true" size={16} />
                </Link>
              </div>
              <figure className="story-portrait">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={portrait}
                  alt={portraitAlt}
                  width={747}
                  height={1024}
                  loading="lazy"
                />
              </figure>
            </article>

            <article
              {...beatProps(3)}
              className="story-beat story-beat-reversed"
              data-discipline={discipline}
            >
              <div className="story-copy">
                <h2 className="story-title">
                  Explore a <em>discipline.</em>
                </h2>
                <div
                  className="story-swatches"
                  role="group"
                  aria-label="Choose a discipline"
                >
                  {disciplines.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="story-swatch"
                      data-swatch={item.id}
                      aria-pressed={discipline === item.id}
                      aria-controls="discipline-preview"
                      onClick={() => setDiscipline(item.id)}
                    >
                      <span />
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <div
                className="story-preview"
                id="discipline-preview"
                aria-live="polite"
              >
                <div
                  key={discipline}
                  className="story-preview-content"
                  aria-live="polite"
                >
                  <DisciplineIcon
                    aria-hidden="true"
                    size={46}
                    strokeWidth={1.25}
                  />
                  <h3>{selected.label}</h3>
                  <p>{selected.description}</p>
                  <Link href={selected.href} className="story-preview-link">
                    Explore {selected.label}{" "}
                    <ArrowUpRight aria-hidden="true" size={16} />
                  </Link>
                </div>
              </div>
            </article>
          </div>

          <nav className="story-controls" aria-label="Story chapters">
            <button
              type="button"
              className="story-step story-prev"
              aria-label="Previous chapter"
              aria-disabled={active === 0}
              onClick={() => goTo(active - 1)}
            >
              <ArrowLeft aria-hidden="true" size={18} />
            </button>
            <ol className="story-chapters">
              {chapters.map((chapter, index) => (
                <li key={chapter}>
                  <button
                    ref={index === 0 ? stepControl : undefined}
                    type="button"
                    aria-label={`0${index + 1} ${chapter}`}
                    aria-current={active === index ? "step" : undefined}
                    onClick={() => goTo(index)}
                  >
                    <span aria-hidden="true">0{index + 1}</span>
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className="story-step story-next"
              aria-label="Next chapter"
              aria-disabled={active === chapters.length - 1}
              onClick={() => goTo(active + 1)}
            >
              <ArrowRight aria-hidden="true" size={18} />
            </button>
          </nav>
        </div>
      </div>
    </section>
  );
}
