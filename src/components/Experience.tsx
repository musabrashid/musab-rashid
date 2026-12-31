import { Entry } from "@/components/Entry";
import { Section } from "@/components/Section";
import { SiteLink } from "@/components/SiteLink";
import { WithLogo } from "@/components/WithLogo";
import { experience } from "@/data/resume";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ul className="-mx-1.5 space-y-3">
        {experience.map((job) => (
          <li key={job.company}>
            <WithLogo logo={job.logo} href={job.href}>
              <h3 className="px-1.5 py-[0.1875rem]">
                <SiteLink href={job.href}>{job.company}</SiteLink>
              </h3>
              <ul>
                {job.roles.map((role) => (
                  <li key={role.title}>
                    <Entry
                      note={role.title}
                      when={`${role.start} – ${role.end}`}
                      bullets={role.bullets}
                    />
                  </li>
                ))}
              </ul>
            </WithLogo>
          </li>
        ))}
      </ul>
    </Section>
  );
}
