import { Emphasized } from "@/components/Emphasized";
import { Line, Section } from "@/components/Section";
import { experience } from "@/data/resume";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <div className="space-y-8">
        {experience.map((job) => (
          <div key={job.company}>
            <Line aside={job.location}>{job.company}</Line>
            <div className="mt-3 space-y-5">
              {job.roles.map((role) => (
                <div key={role.title}>
                  <Line aside={`${role.start} – ${role.end}`}>
                    {role.title}
                  </Line>
                  <ul className="mt-1 space-y-2 px-1.5 text-dim">
                    {role.bullets.map((bullet) => (
                      <li key={bullet}>
                        <Emphasized text={bullet} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
