import { profile } from "@/data/resume";

export function Hero() {
  return (
    <header className="page-shell pt-16 sm:pt-20">
      <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-3">
        <h1>{profile.name}</h1>
        <p className="text-dim">{profile.location}</p>
      </div>
      <p className="mt-6 px-1.5 text-dim sm:ml-[6.75rem]">{profile.title}</p>
    </header>
  );
}
