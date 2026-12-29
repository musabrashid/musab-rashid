import { profile } from "@/data/resume";

const linkClass =
  "underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent";

export function SiteFooter() {
  return (
    <footer className="page-shell pt-10 pb-16 sm:pt-16 sm:pb-24">
      <div className="flex flex-col gap-x-10 gap-y-5 border-t border-line pt-8 sm:flex-row sm:items-baseline sm:justify-between">
        <p className="text-xl font-semibold tracking-[-0.015em]">
          {profile.name}
        </p>
        <div className="flex flex-col items-start gap-x-8 gap-y-3 sm:flex-row">
          <a href={`mailto:${profile.email}`} className={linkClass}>
            {profile.email}
          </a>
          <a
            href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
            className={linkClass}
          >
            {profile.phone}
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
