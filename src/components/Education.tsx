import { Entry } from "@/components/Entry";
import { Section } from "@/components/Section";
import { WithLogo } from "@/components/WithLogo";
import { education } from "@/data/resume";

export function Education() {
  return (
    <Section id="education" title="Education">
      <div className="-mx-1.5">
        <WithLogo logo={education.logo} href={education.href}>
          <Entry
            title={education.school}
            titleHref={education.href}
            note={education.degree}
            when={education.end}
            bullets={[
              education.location,
              ...education.certifications,
              `Relevant coursework: ${education.coursework.join(", ")}`,
            ]}
          />
        </WithLogo>
      </div>
    </Section>
  );
}
