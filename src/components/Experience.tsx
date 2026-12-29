import { Role } from "@/components/Role";
import { Section } from "@/components/Section";
import { experience } from "@/data/resume";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ul className="-mx-1.5">
        {experience.flatMap((job) =>
          job.roles.map((role) => (
            <li key={`${job.company}-${role.title}`}>
              <Role company={job.company} role={role} />
            </li>
          )),
        )}
      </ul>
    </Section>
  );
}
