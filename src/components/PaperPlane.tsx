"use client";

import { useEffect, useRef } from "react";
import { PlaneGame } from "@/components/PlaneGame";
import { isSnowingInChicago } from "@/lib/chicago-weather";
import { startPaperPlane, type PaperPlaneControls } from "@/lib/paper-plane";

/** A decorative plane that lands on section titles. With reduced motion it only appears beside opened entries. */
export function PaperPlane() {
  const craftRef = useRef<SVGSVGElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<PaperPlaneControls | null>(null);

  useEffect(() => {
    const craft = craftRef.current;
    const trail = trailRef.current;
    const column = document.querySelector("#experience .section-grid");
    const sections = Array.from(document.querySelectorAll("section"));
    if (!craft || !trail || !column) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => {
      controlsRef.current?.stop();
      controlsRef.current = startPaperPlane({
        craft,
        trail,
        column,
        sections,
        still: reducedMotion.matches,
        isSnowing: isSnowingInChicago,
      });
    };
    start();
    reducedMotion.addEventListener("change", start);
    return () => {
      reducedMotion.removeEventListener("change", start);
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="plane-sky">
        <canvas ref={trailRef} className="plane-trail" />
        <svg ref={craftRef} className="plane-craft" width="1" height="1">
          <path />
          <path />
        </svg>
      </div>
      <PlaneGame plane={controlsRef} />
    </>
  );
}
