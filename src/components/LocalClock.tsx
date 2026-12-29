"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/resume";

function chicagoTime() {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

/** Location on first paint, then the live time in Chicago. */
export function LocalClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(chicagoTime());
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p className="shrink-0 text-dim tabular-nums">
      {time ? `Chicago · ${time}` : profile.location}
    </p>
  );
}
