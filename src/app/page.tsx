import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { FactLine } from "@/components/FactLine";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { SiteFooter } from "@/components/SiteFooter";

export default function Home() {
  return (
    <>
      <Hero />
      <main>
        <Experience />
        <Projects />
        <Education />
        <FactLine />
      </main>
      <SiteFooter />
    </>
  );
}
