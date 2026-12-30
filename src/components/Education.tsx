import { Entry } from "@/components/Entry";
import { Section } from "@/components/Section";
import { education } from "@/data/resume";

export function Education() {
  return (
    <Section id="education" title="Education">
      <div className="-mx-1.5">
        <Entry
          title={education.school}
          note={education.degree}
          when={education.end}
          bullets={[
            education.location,
            ...education.certifications,
            `Relevant coursework: ${education.coursework.join(", ")}`,
          ]}
        />
      </div>
    </Section>
  );
}
