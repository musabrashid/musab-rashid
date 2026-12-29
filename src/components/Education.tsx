import { Entry, Section } from "@/components/Section";
import { education } from "@/data/resume";

export function Education() {
  return (
    <Section id="education" title="Education">
      <Entry label={education.school} sublabel={education.location}>
        <div className="flex flex-col gap-x-6 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h4 className="text-lg leading-snug font-semibold tracking-[-0.01em]">
            {education.degree}
          </h4>
          <p className="shrink-0 text-muted tabular-nums">{education.end}</p>
        </div>
        <div className="mt-4 max-w-[68ch] space-y-3 leading-relaxed text-muted">
          {education.certifications.map((cert) => (
            <p key={cert}>{cert}</p>
          ))}
          <p>
            <span className="font-semibold text-ink">Relevant coursework:</span>{" "}
            {education.coursework.join(", ")}
          </p>
        </div>
      </Entry>
    </Section>
  );
}
