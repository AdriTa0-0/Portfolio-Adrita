import { motion } from "framer-motion";
import { ArrowUpRight, Award, FileText, Github, Trophy, Youtube } from "lucide-react";
import { projects, projectsHeading, research, type Project } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { InlineChessBoard } from "./InlineChessBoard";
import { Reveal, Section, SectionHeading } from "./primitives";
import {
  isLocalCertificateUrl,
  useCertificatePreview,
  usePending,
  useVideoPreview,
} from "./providers";

function ProjectActions({ project }: { project: Project }) {
  const showPending = usePending();
  const showCertificate = useCertificatePreview();
  const showVideo = useVideoPreview();
  const primary =
    "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90";
  const ghost =
    "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-primary/35 hover:bg-lavender-soft";

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {project.url ? (
        <a
          href={project.url}
          target="_blank"
          rel="noreferrer"
          className={primary}
          aria-label={`Live Website: ${project.title} (opens in a new tab)`}
        >
          Live Website <ArrowUpRight className="size-4" />
        </a>
      ) : null}

      {project.youtubeUrl ? (
        <button
          type="button"
          className={ghost}
          aria-label={`Watch YouTube demo for ${project.title}`}
          onClick={() =>
            showVideo({
              title: project.title,
              subtitle: project.subtitle ?? project.category,
              url: project.youtubeUrl!,
            })
          }
        >
          <Youtube className="size-4 text-primary" /> YouTube
        </button>
      ) : null}

      {!project.hideGithub && project.githubUrl ? (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
          className={ghost}
          aria-label={`GitHub: ${project.title} (opens in a new tab)`}
        >
          <Github className="size-4" /> GitHub
        </a>
      ) : null}

      {project.hasCertificateSlot ? (
        project.certificateUrl ? (
          isLocalCertificateUrl(project.certificateUrl) ? (
            <button
              type="button"
              className={ghost}
              onClick={() =>
                showCertificate({
                  title: project.title,
                  subtitle: project.subtitle ?? project.category,
                  url: project.certificateUrl!,
                })
              }
            >
              <Award className="size-4" /> Certificate Link
            </button>
          ) : (
            <a
              href={project.certificateUrl}
              target="_blank"
              rel="noreferrer"
              className={ghost}
              aria-label={`Certificate Link: ${project.title} (opens in a new tab)`}
            >
              <Award className="size-4" /> Certificate Link
            </a>
          )
        ) : (
          <button
            type="button"
            className={ghost}
            onClick={() =>
              showPending({
                title: "Certificate link on its way",
                body: `The certificate link for ${project.title} hasn't been added yet. It will open in a new tab once added.`,
              })
            }
          >
            <Award className="size-4" /> Certificate Link
          </button>
        )
      ) : null}
    </div>
  );
}

/** Calm editorial preview frame kept ready for real project screenshots. */
function Screenshot({
  project,
  className,
  compact = false,
}: {
  project: Project;
  className?: string;
  compact?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className={cn("overflow-hidden rounded-2xl border border-border bg-background", className)}
    >
      <div className="flex items-center gap-1.5 border-b border-border px-4 py-2" aria-hidden>
        <span className="size-2 rounded-full bg-lavender" />
        <span className="size-2 rounded-full bg-sky" />
        <span className="size-2 rounded-full bg-border" />
      </div>
      {project.image ? (
        <div className="bg-mist/35 p-2">
          <img
            src={project.image}
            alt={`Screenshot of ${project.title}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            className={cn(
              "block w-full rounded-lg",
              compact ? "max-h-[21rem] object-contain" : "h-auto",
            )}
          />
        </div>
      ) : (
        <div
          className={cn(
            "relative grid place-items-center bg-lavender-soft/60",
            compact ? "aspect-[16/7]" : "aspect-[16/9]",
          )}
        >
          <span
            className={cn(
              "font-display italic leading-none text-primary/25",
              compact ? "text-5xl sm:text-6xl" : "text-7xl sm:text-8xl",
            )}
            aria-hidden
          >
            {project.title.charAt(0)}
          </span>
          <span className="absolute bottom-3 left-4 font-mono text-xs text-muted-foreground">
            Screenshot coming soon
          </span>
        </div>
      )}
    </motion.div>
  );
}

export function Projects() {
  const [chessProject, ...otherProjects] = projects;

  return (
    <Section id="projects" className="py-16 sm:py-24">
      <SectionHeading index="04" eyebrow="Selected work" title={projectsHeading} />

      {/* Featured card: AUW Chess Club with screenshot above description & embedded chess board */}
      {chessProject ? (
        <Reveal className="mt-12">
          <article className="grid gap-8 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-10">
            <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
              <div>
                <p className="font-mono text-xs text-plum">{chessProject.tags.join(" · ")}</p>
                <h3 className="mt-2 font-display text-2xl font-medium leading-tight tracking-tight text-ink sm:text-[1.85rem] lg:whitespace-nowrap lg:text-[1.72rem] xl:text-[1.95rem]">
                  {chessProject.title}
                </h3>
              </div>

              <Screenshot project={chessProject} compact />

              <ul className="space-y-2.5 text-sm leading-relaxed text-foreground/85 sm:text-[0.95rem]">
                {chessProject.bullets.map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/60" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1">
                <ProjectActions project={chessProject} />
              </div>
            </div>

            <div className="lg:col-span-5">
              <InlineChessBoard />
            </div>
          </article>
        </Reveal>
      ) : null}

      {/* Remaining project cards: RobiTrail & Mission M27 — image preview first, bullets underneath */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {otherProjects.map((project, index) => (
          <Reveal key={project.slug} delay={0.08 * index} className="h-full">
            <article className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-6 shadow-soft transition-colors duration-200 hover:border-lavender sm:p-8">
              <div className="space-y-5">
                <div>
                  <p className="font-mono text-xs text-plum">{project.tags.join(" · ")}</p>
                  {project.subtitle ? (
                    <p className="mt-1.5 font-mono text-xs font-medium text-primary">
                      {project.subtitle}
                    </p>
                  ) : null}
                  {project.achievement ? (
                    <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-primary">
                      <Trophy className="size-3.5 shrink-0" />
                      <span>{project.achievement}</span>
                    </p>
                  ) : null}
                  <h3 className="mt-2 font-display text-2xl font-medium leading-tight tracking-tight text-ink sm:text-3xl">
                    {project.title}
                  </h3>
                </div>

                {/* Screenshot preview placed cleanly ABOVE description bullets */}
                <Screenshot project={project} />

                <ul className="space-y-2.5 text-sm leading-relaxed text-foreground/85 sm:text-[0.95rem]">
                  {project.bullets.map((line) => (
                    <li key={line} className="flex gap-2.5">
                      <span
                        aria-hidden
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/60"
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-1">
                <ProjectActions project={project} />
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function Research() {
  const themeStyles = {
    burgundy: {
      card: "border-[#F2C7D4]/25 bg-[#76505B] hover:border-[#F2C7D4]/55 hover:shadow-[0_24px_60px_-24px_rgba(118,80,91,0.65)]",
      divider: "border-[#F2C7D4]/25 group-hover:border-[#F2C7D4]/45",
      kicker: "text-[#F2C7D4]/90",
      code: "text-[#F2C7D4]",
      title: "text-[#FFF8FA]",
      body: "text-[#F7E9ED]",
      muted: "text-[#F2C7D4]/85",
      sheen: "via-[#F2C7D4]/20",
      glow: "bg-[#F2C7D4]/25",
      button:
        "border-[#F2C7D4]/40 bg-[#F2C7D4]/15 text-[#FFF8FA] hover:border-[#F2C7D4] hover:bg-[#F2C7D4] hover:text-[#4D2F38]",
    },
    indigo: {
      card: "border-[#C1B9FF]/25 bg-[#292451] hover:border-[#C1B9FF]/55 hover:shadow-[0_24px_60px_-24px_rgba(41,36,81,0.72)]",
      divider: "border-[#C1B9FF]/25 group-hover:border-[#C1B9FF]/45",
      kicker: "text-[#C1B9FF]/90",
      code: "text-[#C1B9FF]",
      title: "text-[#F7F6FF]",
      body: "text-[#E6E3FA]",
      muted: "text-[#C1B9FF]/85",
      sheen: "via-[#C1B9FF]/20",
      glow: "bg-[#C1B9FF]/25",
      button:
        "border-[#C1B9FF]/40 bg-[#C1B9FF]/15 text-[#F7F6FF] hover:border-[#C1B9FF] hover:bg-[#C1B9FF] hover:text-[#1D193B]",
    },
  } as const;

  return (
    <Section
      id="research"
      className="relative overflow-hidden bg-gradient-to-br from-lavender-soft/75 via-mist/55 to-sky-soft/65 py-16 sm:py-22"
    >
      <div className="relative">
        <SectionHeading index="05" eyebrow="Research" title={research.heading} />
        <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-2">
          {research.papers.map((paper, index) => {
            const t = themeStyles[paper.theme];
            return (
              <Reveal key={paper.code} delay={0.08 * index} className="h-full">
                <motion.article
                  whileHover={{ y: -6, scale: 1.012 }}
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  className={cn(
                    "group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border p-6 shadow-soft transition-all duration-300 sm:p-7",
                    t.card,
                  )}
                >
                  {/* Soft ambient highlight in each paper's accent hue */}
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute -right-14 -top-14 size-44 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-90",
                      t.glow,
                    )}
                  />

                  {/* Specular light sweep on hover */}
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full",
                      t.sheen,
                    )}
                  />

                  <div className="relative">
                    <div
                      className={cn(
                        "flex items-center justify-between border-b pb-3 font-mono text-[11px] transition-colors duration-200",
                        t.divider,
                        t.kicker,
                      )}
                    >
                      <span>{paper.field}</span>
                      <span className="tabular-nums">
                        No. {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <p
                      className={cn(
                        "mt-5 font-mono text-xs font-semibold tracking-[0.14em]",
                        t.code,
                      )}
                    >
                      {paper.code}
                    </p>

                    <h3
                      className={cn(
                        "mt-2 font-display text-xl font-medium leading-snug tracking-[0.005em] sm:text-[1.38rem]",
                        t.title,
                      )}
                    >
                      {paper.title}
                    </h3>

                    <p className={cn("mt-4 text-sm leading-relaxed sm:text-[0.94rem]", t.body)}>
                      {paper.description}
                    </p>
                  </div>

                  <div
                    className={cn(
                      "relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4",
                      t.divider,
                    )}
                  >
                    <p className={cn("flex items-center gap-1.5 font-mono text-[11px]", t.muted)}>
                      <FileText className="size-3.5 shrink-0" /> Summary and paper to be added
                    </p>
                    {paper.githubUrl ? (
                      <a
                        href={paper.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`GitHub repository for ${paper.code} (opens in a new tab)`}
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-4 py-1.5 text-xs font-medium backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5",
                          t.button,
                        )}
                      >
                        <Github className="size-3.5" /> GitHub
                      </a>
                    ) : null}
                  </div>
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
