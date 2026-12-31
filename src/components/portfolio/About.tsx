import { ArrowUpRight, Award, BookOpen } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { skills, type ProfessionalSkill } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { Reveal, Section, SectionHeading } from "./primitives";
import { isLocalCertificateUrl, useCertificatePreview, usePending, useSound } from "./providers";
import { TechConveyor } from "./TechConveyor";

const bookSpines = [
  "bg-lavender text-ink border-primary/20",
  "bg-sky text-ink border-primary/15",
  "bg-primary/90 text-primary-foreground border-primary/30",
  "bg-card text-ink border-primary/20",
  "bg-plum/85 text-primary-foreground border-plum/30",
  "bg-sky-soft text-ink border-primary/20",
  "bg-lavender-soft text-ink border-primary/25",
] as const;

const spineHeights = [
  "h-56 sm:h-64",
  "h-52 sm:h-60",
  "h-60 sm:h-68",
  "h-54 sm:h-62",
  "h-58 sm:h-66",
  "h-52 sm:h-60",
  "h-56 sm:h-64",
] as const;

export function Skills() {
  const showPending = usePending();
  const showCertificate = useCertificatePreview();
  const { pop } = useSound();
  const [selectedBook, setSelectedBook] = useState<{
    course: ProfessionalSkill;
    index: number;
  } | null>(null);

  return (
    <Section id="skills" className="overflow-hidden bg-mist/35 py-16 sm:py-24">
      <SectionHeading
        index="02"
        eyebrow="Skills & certificates"
        title={skills.heading}
        subtitle="Technical tools I build with and courses that shaped my foundations."
      />

      {/* Technical Skills — GSAP Infinite Tech Conveyor with authentic brand logos */}
      <div className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Technical Skills
          </h3>
          <p className="font-mono text-xs text-muted-foreground">
            Hover any logo to pause & inspect
          </p>
        </div>
        <TechConveyor />
      </div>

      {/* Professional Skills — Individual book-spine / folder cards on a shelf */}
      <div className="mt-16">
        <div>
          <h3 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Professional Skills
          </h3>
          <p className="mt-1.5 font-mono text-xs text-muted-foreground">
            Click any book spine to slide it out & view details
          </p>
        </div>

        <Reveal delay={0.06} className="mt-6 rounded-3xl border border-border bg-card/80 px-5 pb-6 pt-8 shadow-soft sm:px-8 sm:pt-10">
          <ul className="grid grid-cols-2 items-end gap-3 sm:grid-cols-4 lg:grid-cols-7 lg:gap-2.5">
            {skills.professional.map((course, index) => {
              const isSelected = selectedBook?.index === index;
              return (
                <li key={course.title} className="flex items-end justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      pop();
                      setSelectedBook({ course, index });
                    }}
                    aria-label={`Open course details: ${course.title}`}
                    className={cn(
                      "group relative flex w-full flex-col justify-between overflow-hidden rounded-t-xl rounded-b-sm border p-3.5 text-left shadow-xs transition-all duration-300 ease-out hover:-translate-y-4 hover:shadow-lift focus-visible:-translate-y-4",
                      bookSpines[index % bookSpines.length],
                      spineHeights[index % spineHeights.length],
                      isSelected && "-translate-y-5 shadow-lift ring-2 ring-primary/40",
                    )}
                  >
                    {/* Subtle book-spine top band */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-medium opacity-75">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <BookOpen className="size-3.5 opacity-60 transition-opacity group-hover:opacity-100" />
                    </div>

                    <p className="line-clamp-4 font-display text-sm font-medium leading-snug sm:text-[0.92rem]">
                      {course.title.replace(/[“”]/g, "")}
                    </p>

                    {/* Decorative bottom spine stripe */}
                    <span aria-hidden className="block h-1 w-full rounded-full bg-current opacity-20" />
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Bookshelf plank */}
          <div
            aria-hidden
            className="mt-0.5 h-3.5 w-full rounded-md border border-border bg-lavender/55 shadow-xs"
          />
        </Reveal>
      </div>

      {/* Focused single-book slide-out popup */}
      <Dialog
        open={Boolean(selectedBook)}
        onOpenChange={(open) => {
          if (!open) setSelectedBook(null);
        }}
      >
        <DialogContent className="max-w-lg rounded-3xl border-border bg-card p-6 shadow-lift sm:p-8">
          {selectedBook ? (
            <>
              <DialogHeader className="text-left">
                <p className="inline-flex items-center gap-2 font-mono text-xs text-plum">
                  <Award className="size-3.5 text-primary" />
                  <span>Certificate No. {String(selectedBook.index + 1).padStart(2, "0")}</span>
                </p>
                <DialogTitle className="mt-2 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
                  {selectedBook.course.title}
                </DialogTitle>
                <DialogDescription className="mt-2 text-base text-muted-foreground">
                  {selectedBook.course.provider}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                {selectedBook.course.certificateUrl ? (
                  isLocalCertificateUrl(selectedBook.course.certificateUrl) ? (
                    <button
                      type="button"
                      onClick={() => {
                        const cert = selectedBook.course;
                        const url = cert.certificateUrl!;
                        setSelectedBook(null);
                        showCertificate({
                          title: cert.title.replace(/[“”]/g, ""),
                          subtitle: cert.provider,
                          url,
                        });
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                    >
                      Certificate Link <Award className="size-4" />
                    </button>
                  ) : (
                    <a
                      href={selectedBook.course.certificateUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                      aria-label={`Open certificate for ${selectedBook.course.title} in a new tab`}
                    >
                      Certificate Link <ArrowUpRight className="size-4" />
                    </a>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const courseTitle = selectedBook.course.title;
                      showPending({
                        title: "Certificate link on its way",
                        body: `The certificate link for ${courseTitle} hasn't been added yet. It will open in a new tab once added.`,
                      });
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Certificate link <ArrowUpRight className="size-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
                  className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-lavender-soft"
                >
                  Close
                </button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
