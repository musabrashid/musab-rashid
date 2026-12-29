import { LocalClock } from "@/components/LocalClock";
import { profile } from "@/data/resume";

export function Hero() {
  return (
    <header className="page-shell pt-16 sm:pt-20">
      <div className="flex items-baseline justify-between gap-4">
        <h1>{profile.name}</h1>
        <LocalClock />
      </div>
      <p className="mt-1 text-dim">{profile.title}</p>
      <div className="mt-3 border-b border-rule" />
    </header>
  );
}
