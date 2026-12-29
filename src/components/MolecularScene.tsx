"use client";

import { useEffect, useRef, useState } from "react";

interface MolecularSceneProps {
  accentHex: string;
  active: boolean;
  progress: number;
}

/**
 * Lazy-loaded Three.js WebGL2 geometric sculpture symbolizing molecular
 * science & structured digital systems. Yields before importing Three.js,
 * pauses automatically via IntersectionObserver + visibilitychange, and
 * falls back cleanly to a crisp static SVG mark when WebGL or motion is off.
 */
export function MolecularScene({ accentHex, active, progress }: MolecularSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(progress);
  const activeRef = useRef(active);
  const accentRef = useRef(accentHex);
  const [webglReady, setWebglReady] = useState(false);

  progressRef.current = progress;
  activeRef.current = active;
  accentRef.current = accentHex;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;
    let inView = true;
    let tabVisible = !document.hidden;

    const pointer = { dragging: false, x: 0, y: 0, rx: 0.25, ry: -0.35 };

    const init = async () => {
      if (disposed || !containerRef.current) return;
      let THREE: typeof import("three");
      try {
        THREE = await import("three");
      } catch {
        return;
      }
      if (disposed || !containerRef.current) return;

      const width = containerRef.current.clientWidth || 320;
      const height = containerRef.current.clientHeight || 320;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "low-power",
        });
      } catch {
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      renderer.domElement.setAttribute("aria-hidden", "true");
      containerRef.current.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      camera.position.z = 5.4;

      const group = new THREE.Group();
      scene.add(group);

      // Core icosahedral wireframe + subtle solid inner shell
      const coreGeo = new THREE.IcosahedronGeometry(1.05, 1);
      const wireMat = new THREE.MeshBasicMaterial({
        color: accentRef.current,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      });
      const coreMesh = new THREE.Mesh(coreGeo, wireMat);
      group.add(coreMesh);

      const innerGeo = new THREE.IcosahedronGeometry(0.58, 2);
      const innerMat = new THREE.MeshStandardMaterial({
        color: accentRef.current,
        metalness: 0.35,
        roughness: 0.25,
        transparent: true,
        opacity: 0.9,
      });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      group.add(innerMesh);

      // Two precision orbital rings
      const ringGeo1 = new THREE.TorusGeometry(1.65, 0.018, 12, 72);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x8e8e98,
        transparent: true,
        opacity: 0.45,
      });
      const ring1 = new THREE.Mesh(ringGeo1, ringMat);
      ring1.rotation.x = Math.PI * 0.36;
      ring1.rotation.y = Math.PI * 0.12;
      group.add(ring1);

      const ringGeo2 = new THREE.TorusGeometry(1.98, 0.014, 12, 72);
      const ring2 = new THREE.Mesh(ringGeo2, ringMat);
      ring2.rotation.x = Math.PI * -0.28;
      ring2.rotation.z = Math.PI * 0.2;
      group.add(ring2);

      // Molecular satellite nodes
      const nodeGeo = new THREE.SphereGeometry(0.085, 14, 14);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: accentRef.current,
        metalness: 0.2,
        roughness: 0.35,
      });
      const nodes: Array<{ mesh: import("three").Mesh; angle: number; radius: number; tilt: number }> = [];
      for (let i = 0; i < 6; i++) {
        const mesh = new THREE.Mesh(nodeGeo, nodeMat);
        const radius = i % 2 === 0 ? 1.65 : 1.98;
        const angle = (i / 6) * Math.PI * 2;
        const tilt = i % 2 === 0 ? 0.36 : -0.28;
        group.add(mesh);
        nodes.push({ mesh, angle, radius, tilt });
      }

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
      keyLight.position.set(4, 4, 5);
      scene.add(keyLight);

      const fillLight = new THREE.AmbientLight(0xffffff, 0.85);
      scene.add(fillLight);

      const onPointerDown = (e: PointerEvent) => {
        pointer.dragging = true;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        renderer.domElement.setPointerCapture?.(e.pointerId);
      };
      const onPointerMove = (e: PointerEvent) => {
        if (!pointer.dragging) return;
        const dx = e.clientX - pointer.x;
        const dy = e.clientY - pointer.y;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.ry += dx * 0.008;
        pointer.rx = Math.max(-1.1, Math.min(1.1, pointer.rx + dy * 0.008));
      };
      const onPointerUp = () => {
        pointer.dragging = false;
      };

      const onResize = () => {
        if (!containerRef.current) return;
        const w = containerRef.current.clientWidth || 320;
        const h = containerRef.current.clientHeight || 320;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      const onVisibility = () => {
        tabVisible = !document.hidden;
      };

      const io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      io.observe(el);

      renderer.domElement.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("resize", onResize);
      document.addEventListener("visibilitychange", onVisibility);

      let lastAccent = accentRef.current;
      let t = 0;

      const tick = () => {
        if (disposed) return;
        rafId = requestAnimationFrame(tick);
        if (!inView || !tabVisible || !activeRef.current) return;

        t += 0.008;
        if (accentRef.current !== lastAccent) {
          lastAccent = accentRef.current;
          wireMat.color.set(lastAccent);
          innerMat.color.set(lastAccent);
          nodeMat.color.set(lastAccent);
        }

        const p = progressRef.current;
        group.rotation.y = pointer.ry + t * 0.35 + p * 2.2;
        group.rotation.x = pointer.rx + Math.sin(t * 0.5) * 0.1 + p * 0.45;
        innerMesh.rotation.y = -t * 0.6;
        ring1.rotation.z = t * 0.18;
        ring2.rotation.y = -t * 0.14;

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const a = n.angle + t * (i % 2 === 0 ? 0.55 : -0.4);
          n.mesh.position.set(
            Math.cos(a) * n.radius,
            Math.sin(a) * Math.sin(n.tilt * Math.PI) * n.radius,
            Math.sin(a) * Math.cos(n.tilt * Math.PI) * n.radius
          );
        }

        renderer.render(scene, camera);
      };

      setWebglReady(true);
      tick();

      cleanupFn = () => {
        io.disconnect();
        cancelAnimationFrame(rafId);
        renderer.domElement.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibility);
        coreGeo.dispose();
        innerGeo.dispose();
        ringGeo1.dispose();
        ringGeo2.dispose();
        nodeGeo.dispose();
        wireMat.dispose();
        innerMat.dispose();
        ringMat.dispose();
        nodeMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      };
    };

    const timer = window.setTimeout(init, 60);

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      cleanupFn?.();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto aspect-square w-full max-w-[360px] cursor-grab select-none active:cursor-grabbing"
      aria-label="Interactive 3D molecular lattice centerpiece. Drag to rotate."
    >
      {/* Static SVG fallback rendered immediately for fast first paint */}
      <svg
        viewBox="0 0 240 240"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
          webglReady ? "opacity-0" : "opacity-100"
        }`}
        aria-hidden="true"
      >
        <ellipse
          cx="120"
          cy="120"
          rx="86"
          ry="34"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.2"
          transform="rotate(-24 120 120)"
        />
        <ellipse
          cx="120"
          cy="120"
          rx="96"
          ry="30"
          fill="none"
          stroke="var(--border)"
          strokeWidth="1.2"
          transform="rotate(28 120 120)"
        />
        <circle cx="120" cy="120" r="34" fill="var(--accent)" opacity="0.16" />
        <circle cx="120" cy="120" r="18" fill="var(--accent)" opacity="0.85" />
        <circle cx="196" cy="86" r="5" fill="var(--accent)" />
        <circle cx="48" cy="156" r="4" fill="var(--accent)" />
      </svg>
    </div>
  );
}
