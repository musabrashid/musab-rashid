import { Emphasized } from "@/components/Emphasized";
import { Entry, Section } from "@/components/Section";
import { projects } from "@/data/resume";

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      {projects.map((project) => (
        <Entry key={project.name} label={project.name} sublabel={project.org}>
          <p className="max-w-[68ch] leading-relaxed text-muted">
            <Emphasized text={project.description} />
          </p>
        </Entry>
      ))}
    </Section>
  );
}
