"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/resume";
import { fetchChicagoTemperature } from "@/lib/chicago-weather";

const WEATHER_REFRESH_MS = 15 * 60_000;

function chicagoTime() {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

/** Location on first paint, then Chicago time and the current temperature. */
export function LocalClock() {
  const [time, setTime] = useState<string | null>(null);
  const [degrees, setDegrees] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setTime(chicagoTime());
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      fetchChicagoTemperature()
        .then((value) => {
          if (!cancelled) setDegrees(value);
        })
        .catch(() => {
          if (!cancelled) setDegrees(null);
        });
    };
    refresh();
    const id = window.setInterval(refresh, WEATHER_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const parts = ["Chicago"];
  if (time) parts.push(time);
  if (degrees !== null) parts.push(`${degrees}°`);

  return (
    <p className="shrink-0 text-dim tabular-nums">{time ? parts.join(" · ") : profile.location}</p>
  );
}
