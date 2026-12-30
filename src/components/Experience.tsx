import { Entry } from "@/components/Entry";
import { Section } from "@/components/Section";
import { experience } from "@/data/resume";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ul className="-mx-1.5">
        {experience.flatMap((job) =>
          job.roles.map((role) => (
            <li key={`${job.company}-${role.title}`}>
              <Entry
                title={job.company}
                note={role.title}
                when={`${role.start} – ${role.end}`}
                bullets={role.bullets}
              />
            </li>
          )),
        )}
      </ul>
    </Section>
  );
}
