"use client";

import { useEffect, useRef } from "react";
import { startPaperPlane } from "@/lib/paper-plane";

/** A decorative plane that lands on section titles. With reduced motion it only appears beside opened roles. */
export function PaperPlane() {
  const craftRef = useRef<SVGSVGElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const craft = craftRef.current;
    const trail = trailRef.current;
    const column = document.querySelector("#experience .section-grid");
    const sections = Array.from(document.querySelectorAll("section"));
    if (!craft || !trail || !column) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = () =>
      startPaperPlane({ craft, trail, column, sections, still: reducedMotion.matches });
    let stop = start();
    const restart = () => {
      stop();
      stop = start();
    };
    reducedMotion.addEventListener("change", restart);
    return () => {
      reducedMotion.removeEventListener("change", restart);
      stop();
    };
  }, []);

  return (
    <div aria-hidden="true" className="plane-sky">
      <canvas ref={trailRef} className="plane-trail" />
      <svg ref={craftRef} className="plane-craft" width="1" height="1">
        <path />
        <path />
      </svg>
    </div>
  );
}
