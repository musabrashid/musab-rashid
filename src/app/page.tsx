import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { PaperPlane } from "@/components/PaperPlane";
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
      </main>
      <SiteFooter />
      <PaperPlane />
    </>
  );
}
