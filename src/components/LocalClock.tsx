"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/resume";

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=41.85&longitude=-87.65&current=temperature_2m&temperature_unit=fahrenheit&timezone=America%2FChicago";
const WEATHER_REFRESH_MS = 15 * 60_000;

function chicagoTime() {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

async function chicagoTemperature() {
  const response = await fetch(WEATHER_URL);
  if (!response.ok) throw new Error("weather unavailable");
  const data = (await response.json()) as { current?: { temperature_2m?: number } };
  const degrees = data.current?.temperature_2m;
  return typeof degrees === "number" ? Math.round(degrees) : null;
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
      chicagoTemperature()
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
