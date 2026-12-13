import Preloader from "@/components/Preloader";
import Story from "@/components/Story";
import About from "@/components/About";
import Education from "@/components/Education";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import Reveal from "@/components/Reveal";
import { resolveCertImages } from "@/content/certImages";

/**
 * One page. The scroll story carries the intro wordmark, the credentials wall, the
 * statement, the zoom and the capability screens; everything below it is the same
 * plain HTML the first site used, so the content stays readable without WebGL.
 */
export default function Page() {
  const certs = resolveCertImages();

  return (
    <main>
      <Preloader />
      <Story certs={certs} />
      <About />
      <Education />
      <Skills />
      <Contact />
      <Reveal />
    </main>
  );
}
