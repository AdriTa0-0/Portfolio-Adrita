import { createFileRoute } from "@tanstack/react-router";
import { About, Academics, Skills } from "@/components/portfolio/About";
import { Contact, Footer } from "@/components/portfolio/Contact";
import { Hero } from "@/components/portfolio/Hero";
import { Achievements, Experience, Interests, Leadership } from "@/components/portfolio/Journey";
import { Mitzu } from "@/components/portfolio/Mitzu";
import { Nav } from "@/components/portfolio/Nav";
import { PendingProvider, SoundProvider } from "@/components/portfolio/providers";
import { Projects, Research } from "@/components/portfolio/Work";

const title = "Adrita Guha — Computer Science Student";
const description =
  "Adrita's little universe: the projects, research, experience and achievements of a Computer Science student at Asian University for Women.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <SoundProvider>
      <PendingProvider>
        <a
          href="#about"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <Nav />
        <main>
          <Hero />
          <About />
          <Academics />
          <Skills />
          <Projects />
          <Research />
          <Experience />
          <Leadership />
          <Achievements />
          <Interests />
          <Contact />
        </main>
        <Footer />
        <Mitzu />
      </PendingProvider>
    </SoundProvider>
  );
}
