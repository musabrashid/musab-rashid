import { Emphasized } from "@/components/Emphasized";
import { Line, Section } from "@/components/Section";
import { projects } from "@/data/resume";

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      <div className="space-y-5">
        {projects.map((project) => (
          <div key={project.name}>
            <Line aside={project.org}>{project.name}</Line>
            <p className="mt-1 px-1.5 text-dim">
              <Emphasized text={project.description} />
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
