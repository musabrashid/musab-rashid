import { Line, Section } from "@/components/Section";
import { education } from "@/data/resume";

export function Education() {
  return (
    <Section id="education" title="Education">
      <Line aside={education.end}>{education.school}</Line>
      <div className="mt-1 space-y-2 px-1.5 text-dim">
        <p>
          {education.degree}, {education.location}
        </p>
        {education.certifications.map((cert) => (
          <p key={cert}>{cert}</p>
        ))}
        <p>Relevant coursework: {education.coursework.join(", ")}</p>
      </div>
    </Section>
  );
}
