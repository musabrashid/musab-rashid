import { Section } from "@/components/Section";
import { education } from "@/data/resume";

export function Education() {
  return (
    <Section id="education" title="Education">
      <div className="quiet-row -mx-1.5 px-1.5 py-[0.1875rem]">
        <div className="role-line flex items-start justify-between gap-4">
          <p className="min-w-0">
            <span>{education.school}</span>
            <span className="quiet-comma text-dim">, </span>
            <span className="quiet-note">{education.degree}</span>
          </p>
          <p className="role-when shrink-0 text-dim tabular-nums whitespace-nowrap">
            {education.end}
          </p>
        </div>
        <div className="mt-1 space-y-1 text-dim">
          <p>{education.location}</p>
          {education.certifications.map((cert) => (
            <p key={cert}>{cert}</p>
          ))}
          <p>Relevant coursework: {education.coursework.join(", ")}</p>
        </div>
      </div>
    </Section>
  );
}
