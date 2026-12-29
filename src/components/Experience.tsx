import { Emphasized } from "@/components/Emphasized";
import { Entry, Section } from "@/components/Section";
import { experience } from "@/data/resume";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      {experience.map((job) => (
        <Entry key={job.company} label={job.company} sublabel={job.location}>
          <div className="space-y-12">
            {job.roles.map((role) => (
              <div key={role.title}>
                <div className="flex flex-col gap-x-6 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h4 className="text-lg leading-snug font-semibold tracking-[-0.01em]">
                    {role.title}
                  </h4>
                  <p className="shrink-0 text-muted tabular-nums">
                    {role.start} – {role.end}
                  </p>
                </div>
                <ul className="mt-4 max-w-[68ch] list-disc space-y-3 pl-[1.1em] leading-relaxed text-muted marker:text-accent">
                  {role.bullets.map((bullet) => (
                    <li key={bullet}>
                      <Emphasized text={bullet} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Entry>
      ))}
    </Section>
  );
}
