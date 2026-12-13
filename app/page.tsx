import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import Story from "@/components/Story";
import About from "@/components/About";
import Education from "@/components/Education";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import Reveal from "@/components/Reveal";
import { resolveCertImages } from "@/content/certImages";

/**
 * One page. The hero hangs the lanyard over an interactive survey grid, the scroll story carries
 * the statement, the credentials wall and the capability screens in DOM only, and everything below
 * is the same plain HTML the first site used.
 */
export default function Page() {
  const certs = resolveCertImages();

  return (
    <main>
      <Preloader />
      <Hero />
      <Story certs={certs} />
      <About />
      <Education />
      <Skills />
      <Contact />
      <Reveal />
    </main>
  );
}
