"use client";

import { useEffect, useRef } from "react";
import { Rotate3D } from "lucide-react";

export function MolecularScene({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const rotate = useRef<(() => void) | null>(null);
  const activeRef = useRef(active);
  const reconcile = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeRef.current = active;
    reconcile.current?.();
  }, [active]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const motion = window.matchMedia(
      "(prefers-reduced-motion: reduce), (max-height: 660px), (max-width: 360px), (max-width: 700px) and (max-height: 760px)",
    );
    let visible = false;
    let pending = false;
    let unavailable = false;
    let timer = 0;
    let disposed = false;
    let frame = 0;
    let renderer:
      | Awaited<
          ReturnType<
            (typeof import("./molecular-renderer"))["createMolecularRenderer"]
          >
        >
      | undefined;
    const canRender = () =>
      !disposed &&
      activeRef.current &&
      visible &&
      !document.hidden &&
      !motion.matches;

    const draw = () => {
      frame = 0;
      if (canRender()) renderer?.draw();
    };

    const requestDraw = () => {
      if (!frame && canRender()) frame = requestAnimationFrame(draw);
    };

    const sync = () => {
      if (!canRender()) {
        cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      if (renderer) {
        requestDraw();
        return;
      }
      if (pending || unavailable) return;
      pending = true;
      // Leave time for the poster to paint before loading any WebGL code.
      timer = window.setTimeout(async () => {
        try {
          if (!canRender()) return;
          const { createMolecularRenderer } =
            await import("./molecular-renderer");
          if (!canRender()) return;
          renderer = createMolecularRenderer(element, requestDraw);
          unavailable = !renderer;
          rotate.current = renderer?.rotate ?? null;
          if (renderer) requestDraw();
        } catch {
          unavailable = true;
        } finally {
          pending = false;
        }
      }, 160);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.05 },
    );
    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      frame = 0;
      element.removeAttribute("data-rendered");
    };
    const onContextRestored = () => sync();

    reconcile.current = sync;
    observer.observe(element);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    element.addEventListener("webglcontextlost", onContextLost, true);
    element.addEventListener("webglcontextrestored", onContextRestored, true);

    return () => {
      disposed = true;
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      element.removeEventListener("webglcontextlost", onContextLost, true);
      element.removeEventListener(
        "webglcontextrestored",
        onContextRestored,
        true,
      );
      reconcile.current = null;
      rotate.current = null;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      renderer?.dispose();
    };
  }, []);

  return (
    <figure className="story-sculpture">
      <div ref={root} className="story-orbit">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/orbit-poster-v1.svg"
          alt="An abstract blue crystal suspended inside two silver orbital rings"
          width={600}
          height={600}
          fetchPriority="high"
        />
      </div>
      <figcaption className="story-orbit-caption">
        <button type="button" onClick={() => rotate.current?.()}>
          <Rotate3D aria-hidden="true" size={16} /> Rotate sculpture
        </button>
      </figcaption>
    </figure>
  );
}
