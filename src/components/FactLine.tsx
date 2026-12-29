"use client";

import { useEffect, useState } from "react";

const facts = [
  "The wait-time model is in an app used by 15M people a month.",
  "SQL tuning cut query runtime by 87%.",
  "Three roles at United, starting in June 2023.",
  "At fabric, churn went from 17% to 8%.",
];

/** A quiet line that cycles a few facts from the resume. */
export function FactLine() {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let fade = 0;
    const id = window.setInterval(() => {
      setShown(false);
      fade = window.setTimeout(() => {
        setIndex((value) => (value + 1) % facts.length);
        setShown(true);
      }, 280);
    }, 6400);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(fade);
    };
  }, []);

  return (
    <p
      className="page-shell pt-10 text-dim transition-opacity duration-300"
      style={{ opacity: shown ? 1 : 0 }}
    >
      {facts[index]}
    </p>
  );
}
