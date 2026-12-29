import { profile } from "@/data/resume";

export function Hero() {
  return (
    <header className="bg-hero text-white">
      <div className="page-shell pt-24 pb-12 sm:pt-36 sm:pb-16">
        <h1 className="-ml-[0.04em] text-[clamp(3.25rem,11vw,7.5rem)] leading-[0.95] font-semibold tracking-[-0.04em] text-balance">
          {profile.name}
        </h1>
        <div className="mt-10 flex flex-col gap-8 sm:mt-14 md:flex-row md:items-end md:justify-between">
          <div className="text-lg leading-snug sm:text-xl">
            <p className="font-medium">{profile.title}</p>
            <p className="mt-1 text-white/80">{profile.location}</p>
          </div>
          <div className="flex flex-wrap gap-3 font-medium">
            <a
              href={`mailto:${profile.email}`}
              className="rounded-md bg-white px-4 py-2.5 text-[#124539] transition-colors hover:bg-[#d9eae3]"
            >
              Email me
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md px-4 py-2.5 ring-1 ring-white/50 transition-colors ring-inset hover:bg-white/10 hover:ring-white"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
