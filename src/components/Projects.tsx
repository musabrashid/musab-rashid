import { Entry } from "@/components/Entry";
import { Section } from "@/components/Section";
import { WithLogo } from "@/components/WithLogo";
import { projects } from "@/data/resume";

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      <ul className="-mx-1.5">
        {projects.map((project) => (
          <li key={project.name}>
            <WithLogo logo={project.logo} href={project.href}>
              <Entry
                title={project.name}
                note={project.org}
                noteHref={project.href}
                bullets={project.bullets}
              />
            </WithLogo>
          </li>
        ))}
      </ul>
    </Section>
  );
}
