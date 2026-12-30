import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, Hammer, Puzzle, Sparkles, Telescope } from "lucide-react";
import { useState } from "react";
import { about, academics, skills } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { Reveal, Section, SectionHeading } from "./primitives";
import { useSound } from "./providers";

const traitIcons = { problem: Puzzle, creativity: Sparkles, curiosity: Telescope, building: Hammer } as const;

export function About() {
  const { pop } = useSound();
  const [selected, setSelected] = useState<(typeof about.traits)[number]["key"]>("building");
  const current = about.traits.find((trait) => trait.key === selected) ?? about.traits[0];
  const [lead, ...rest] = about.paragraphs;

  return (
    <Section id="about">
      <SectionHeading index="01" eyebrow="About" title={about.heading} />
      <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="font-display text-2xl leading-snug text-ink sm:text-3xl">{lead}</p>
          </Reveal>
          <div className="mt-8 space-y-6 border-l border-lavender pl-6 text-lg leading-relaxed text-foreground/80">
            {rest.map((paragraph, index) => (
              <Reveal key={paragraph} delay={0.08 * index}>
                <p>{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="lg:col-span-5" delay={0.15}>
          <div className="rounded-[2rem] bg-lavender-soft p-6 sm:p-8 lg:sticky lg:top-28">
            <p className="eyebrow">How I work</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {about.traits.map((trait) => {
                const Icon = traitIcons[trait.key];
                const active = trait.key === selected;
                return (
                  <button
                    key={trait.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelected(trait.key);
                      pop();
                    }}
                    onPointerEnter={() => setSelected(trait.key)}
                    className={cn(
                      "group flex flex-col items-start gap-6 rounded-2xl border p-4 text-left transition-all duration-300",
                      active
                        ? "-translate-y-1 border-primary bg-primary text-primary-foreground shadow-soft"
                        : "border-transparent bg-background text-ink hover:border-lavender",
                    )}
                  >
                    <Icon className={cn("size-6 transition-transform duration-500", active && "rotate-12 scale-110")} />
                    <span className="text-sm font-medium leading-tight">{trait.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 min-h-24" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.p
                  key={current.key}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="font-display text-xl italic leading-snug text-plum"
                >
                  “{current.echo}”
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

export function Academics() {
  return (
    <Section id="academics" className="py-10 sm:py-12">
      <Reveal>
        <div className="grain relative overflow-hidden rounded-[2.5rem] bg-sky-soft px-6 py-14 sm:px-12 sm:py-20">
          <svg viewBox="0 0 800 300" className="pointer-events-none absolute inset-0 size-full" fill="none" preserveAspectRatio="none" aria-hidden>
            <motion.path
              d="M-20 260 C 160 120, 260 300, 420 170 S 700 40, 830 90"
              className="stroke-plum/40"
              strokeWidth="1.5"
              strokeDasharray="3 10"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 2.4, ease: "easeInOut" }}
            />
          </svg>
          <div className="relative grid items-end gap-10 lg:grid-cols-2">
            <div>
              <p className="eyebrow flex items-center gap-3">
                <span className="text-foreground/40">02</span>
                <span className="h-px w-10 bg-plum/40" aria-hidden />
                Academic background
              </p>
              <h2 className="mt-5 font-display text-4xl font-medium leading-[1.05] tracking-tight text-ink sm:text-5xl">
                {academics.heading}
              </h2>
            </div>
            <div className="rounded-3xl bg-background p-7 shadow-soft transition-transform duration-500 hover:-rotate-1 sm:p-9">
              <GraduationCap className="size-8 text-plum" aria-hidden />
              <p className="mt-6 font-display text-3xl leading-tight text-ink sm:text-4xl">{academics.university}</p>
              <p className="mt-3 text-lg text-muted-foreground">{academics.role}</p>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

const panelStyles = ["bg-lavender-soft lg:col-span-7", "bg-mist lg:col-span-5", "bg-sky-soft lg:col-span-7", "bg-card border border-border lg:col-span-5"];

export function Skills() {
  return (
    <Section id="skills">
      <SectionHeading index="03" eyebrow="Skills & technologies" title={skills.heading} subtitle="Pick one up and move it around. They snap back." />
      <div className="mt-14 grid gap-4 lg:grid-cols-12">
        {skills.groups.map((group, groupIndex) => (
          <Reveal key={group.key} delay={0.06 * groupIndex} className={cn("rounded-[2rem] p-7 sm:p-9", panelStyles[groupIndex])}>
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-display text-2xl text-ink">{group.title}</h3>
              <span className="font-mono text-xs text-muted-foreground">{String(group.items.length).padStart(2, "0")}</span>
            </div>
            <ul className="mt-8 flex flex-wrap gap-3">
              {group.items.map((item, index) => (
                <motion.li
                  key={item}
                  drag
                  dragSnapToOrigin
                  dragElastic={0.5}
                  whileHover={{ y: -5, rotate: index % 2 === 0 ? -3 : 3 }}
                  whileDrag={{ scale: 1.12, zIndex: 10 }}
                  transition={{ type: "spring", stiffness: 380, damping: 18 }}
                  className="cursor-grab select-none rounded-full border border-primary/15 bg-background px-5 py-2.5 text-base font-medium text-ink shadow-soft active:cursor-grabbing"
                >
                  {item}
                </motion.li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
