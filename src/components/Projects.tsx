import { Emphasized } from "@/components/Emphasized";
import { Section } from "@/components/Section";
import { projects } from "@/data/resume";

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      <ul className="-mx-1.5">
        {projects.map((project) => (
          <li key={project.name} className="quiet-row px-1.5 py-[0.1875rem]">
            <p>
              <span>{project.name}</span>
              <span className="quiet-comma text-dim">, </span>
              <span className="quiet-note">{project.org}</span>
            </p>
            <p className="mt-1 text-dim">
              <Emphasized text={project.description} />
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
