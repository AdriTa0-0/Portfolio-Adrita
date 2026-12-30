import { motion } from "framer-motion";
import { ArrowUpRight, FileText, Github, Trophy } from "lucide-react";
import { projects, projectsHeading, research, type Project } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { Reveal, Section, SectionHeading } from "./primitives";
import { usePending } from "./providers";

function ProjectActions({ project, inverted = false }: { project: Project; inverted?: boolean }) {
  const showPending = usePending();
  const primary = cn(
    "inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-transform hover:-translate-y-0.5",
    inverted ? "bg-background text-ink" : "bg-primary text-primary-foreground",
  );
  const ghost = cn(
    "inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-colors",
    inverted ? "border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10" : "border-primary/25 text-ink hover:bg-lavender-soft",
  );
  return (
    <div className="flex flex-wrap gap-3">
      {project.url ? (
        <a href={project.url} target="_blank" rel="noreferrer" className={primary} aria-label={`View project: ${project.title} (opens in a new tab)`}>
          View Project <ArrowUpRight className="size-4" />
        </a>
      ) : (
        <button
          type="button"
          className={primary}
          aria-label={`View project: ${project.title}`}
          onClick={() => showPending({ title: `${project.title} link on its way`, body: "The link for this project hasn't been added yet. It will open from this button once it is." })}
        >
          View Project <ArrowUpRight className="size-4" />
        </button>
      )}
      {project.githubUrl ? (
        <a href={project.githubUrl} target="_blank" rel="noreferrer" className={ghost} aria-label={`${project.title} on GitHub (opens in a new tab)`}>
          <Github className="size-4" /> GitHub
        </a>
      ) : (
        <button
          type="button"
          className={ghost}
          aria-label={`${project.title} on GitHub`}
          onClick={() => showPending({ title: "GitHub link on its way", body: `The GitHub link for ${project.title} hasn't been added yet.` })}
        >
          <Github className="size-4" /> GitHub
        </button>
      )}
    </div>
  );
}

/** Stands in for a real screenshot until one is supplied. */
function Screenshot({ project, className }: { project: Project; className?: string }) {
  return (
    <motion.div
      whileHover={{ rotate: -1.5, y: -6 }}
      transition={{ type: "spring", stiffness: 200, damping: 18 }}
      className={cn("overflow-hidden rounded-3xl border border-border bg-background shadow-lift", className)}
    >
      <div className="flex items-center gap-1.5 border-b border-border px-4 py-3" aria-hidden>
        <span className="size-2.5 rounded-full bg-lavender" />
        <span className="size-2.5 rounded-full bg-sky" />
        <span className="size-2.5 rounded-full bg-mist" />
      </div>
      {project.image ? (
        <img src={project.image} alt={`Screenshot of ${project.title}`} loading="lazy" className="aspect-[16/10] w-full object-cover" />
      ) : (
        <div className="dot-grid relative grid aspect-[16/10] place-items-center bg-lavender-soft">
          <span className="font-display text-[7rem] italic leading-none text-primary/25 sm:text-[9rem]" aria-hidden>
            {project.title.charAt(0)}
          </span>
          <span className="absolute bottom-4 left-4 rounded-full bg-background px-3 py-1 font-mono text-[0.7rem] uppercase tracking-widest text-muted-foreground">
            Screenshot coming soon
          </span>
        </div>
      )}
    </motion.div>
  );
}

function Tags({ project, inverted = false }: { project: Project; inverted?: boolean }) {
  if (project.tags.length === 0) {
    return <p className={cn("font-mono text-xs", inverted ? "text-primary-foreground/70" : "text-muted-foreground")}>Tech stack to be added</p>;
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {project.tags.map((tag) => (
        <li
          key={tag}
          className={cn(
            "rounded-full px-3 py-1 font-mono text-xs",
            inverted ? "bg-primary-foreground/15 text-primary-foreground" : "bg-lavender-soft text-accent-foreground",
          )}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

function Description({ project, inverted = false }: { project: Project; inverted?: boolean }) {
  return project.description ? (
    <p className={cn("text-lg", inverted ? "text-primary-foreground/90" : "text-foreground/80")}>{project.description}</p>
  ) : (
    <p className={cn("text-lg italic", inverted ? "text-primary-foreground/70" : "text-muted-foreground")}>Project description coming soon.</p>
  );
}

function Achievement({ text, inverted = false }: { text: string; inverted?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium",
        inverted ? "bg-background text-ink" : "bg-primary text-primary-foreground",
      )}
    >
      <Trophy className="size-4" /> {text}
    </span>
  );
}

export function Projects() {
  const [first, second] = projects.filter((project) => project.featured);
  const rest = projects.filter((project) => !project.featured);

  return (
    <Section id="projects">
      <SectionHeading index="04" eyebrow="Selected projects" title={projectsHeading} />

      {first ? (
        <Reveal className="mt-14">
          <article className="grain relative overflow-hidden rounded-[2.5rem] bg-primary p-7 text-primary-foreground sm:p-12">
            <div className="relative grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-foreground/70">01 · {first.category}</p>
                <h3 className="mt-4 font-display text-6xl font-medium leading-none tracking-tight sm:text-8xl">{first.title}</h3>
                {first.achievement ? <div className="mt-6"><Achievement text={first.achievement} inverted /></div> : null}
                <div className="mt-6 max-w-md"><Description project={first} inverted /></div>
                <div className="mt-6"><Tags project={first} inverted /></div>
                <div className="mt-8"><ProjectActions project={first} inverted /></div>
              </div>
              <Screenshot project={first} className="lg:col-span-6 lg:translate-x-6 lg:rotate-2" />
            </div>
          </article>
        </Reveal>
      ) : null}

      {second ? (
        <Reveal className="mt-6 lg:ml-[12%]">
          <article className="relative overflow-hidden rounded-[2.5rem] bg-lavender p-7 sm:p-12">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <Screenshot project={second} className="lg:order-first lg:col-span-5 lg:-rotate-2" />
              <div className="lg:col-span-7">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink/70">02 · {second.category}</p>
                <h3 className="mt-4 font-display text-6xl font-medium italic leading-none tracking-tight text-ink sm:text-7xl">{second.title}</h3>
                {second.achievement ? <div className="mt-6"><Achievement text={second.achievement} /></div> : null}
                <div className="mt-6 max-w-md"><Description project={second} /></div>
                <div className="mt-6"><Tags project={second} /></div>
                <div className="mt-8"><ProjectActions project={second} /></div>
              </div>
            </div>
          </article>
        </Reveal>
      ) : null}

      <ul className="mt-16 border-t border-border">
        {rest.map((project, index) => (
          <li key={project.slug} className="border-b border-border">
            <Reveal delay={0.05 * index}>
              <article className="group grid gap-6 rounded-3xl px-2 py-8 transition-colors duration-300 hover:bg-lavender-soft/60 sm:px-6 lg:grid-cols-12 lg:items-center">
                <p className="font-mono text-sm text-muted-foreground lg:col-span-1">{String(index + 3).padStart(2, "0")}</p>
                <div className="lg:col-span-5">
                  <h3 className="font-display text-3xl leading-tight text-ink transition-transform duration-300 group-hover:translate-x-2 sm:text-4xl">
                    {project.title}
                  </h3>
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-plum">{project.category}</p>
                </div>
                <div className="space-y-3 lg:col-span-3">
                  {project.description ? (
                    <p className="text-foreground/80">{project.description}</p>
                  ) : (
                    <p className="italic text-muted-foreground">Project description coming soon.</p>
                  )}
                  <Tags project={project} />
                </div>
                <div className="lg:col-span-3 lg:justify-self-end">
                  <ProjectActions project={project} />
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Research() {
  return (
    <Section id="research" className="bg-mist">
      <SectionHeading index="05" eyebrow="Research" title={research.heading} />
      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        {research.papers.map((paper, index) => (
          <Reveal key={paper.code} delay={0.1 * index}>
            <motion.article
              whileHover={{ y: -8, rotate: index === 0 ? -0.6 : 0.6 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              className="relative h-full bg-card p-8 shadow-lift sm:p-12"
            >
              <div className="flex items-center justify-between border-b border-foreground/15 pb-4 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground">
                <span>Research project</span>
                <span>No. {String(index + 1).padStart(2, "0")}</span>
              </div>
              <p className="mt-10 text-center font-mono text-sm tracking-[0.3em] text-plum">{paper.code.toUpperCase()}</p>
              <h3 className="mx-auto mt-5 max-w-md text-center font-display text-2xl leading-snug text-ink sm:text-[1.7rem]">{paper.title}</h3>
              <p className="mt-6 text-center text-sm italic text-muted-foreground">Adrita Guha · {paper.field}</p>
              <div className="mx-auto mt-10 max-w-sm space-y-2.5" aria-hidden>
                <div className="h-px bg-foreground/15" />
                <div className="h-px bg-foreground/15" />
                <div className="h-px w-2/3 bg-foreground/15" />
              </div>
              <p className="mt-8 flex items-center justify-center gap-2 font-mono text-xs text-muted-foreground">
                <FileText className="size-3.5" /> Summary and paper to be added
              </p>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
