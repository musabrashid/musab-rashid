import { Role } from "@/components/Role";
import { Line, Section } from "@/components/Section";
import { experience } from "@/data/resume";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <div className="space-y-6">
        {experience.map((job) => (
          <div key={job.company}>
            <Line aside={job.location}>
              <span className="text-dim">{job.company}</span>
            </Line>
            <div className="mt-1">
              {job.roles.map((role) => (
                <Role key={role.title} role={role} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
