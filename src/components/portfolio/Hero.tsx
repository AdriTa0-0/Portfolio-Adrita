import { AnimatePresence, motion } from "framer-motion";
import { Hammer, Puzzle, Sparkles, Telescope } from "lucide-react";
import { useState } from "react";
import { about, identity } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";
import { TypingMitzu } from "./TypingMitzu";

const traitIcons = {
  problem: Puzzle,
  creativity: Sparkles,
  curiosity: Telescope,
  building: Hammer,
} as const;

function HeroCodeBox() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      {/* Subtle editor bar */}
      <div className="flex items-center justify-between border-b border-border bg-mist/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-lavender" />
          <span className="size-2.5 rounded-full bg-sky" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <span className="font-mono text-xs text-muted-foreground">adrita.ts</span>
        <span className="w-8" aria-hidden />
      </div>

      {/* Code above image */}
      <div className="p-5 font-mono text-[0.8rem] leading-relaxed text-foreground/85 sm:p-6">
        <pre className="whitespace-pre-wrap break-words font-mono">
          <span className="text-plum">const</span>{" "}
          <span className="font-medium text-ink">adrita</span> = {"{"}
          {"\n"}
          {"  "}
          <span className="text-muted-foreground">name:</span>{" "}
          <span className="text-primary">"{identity.name}"</span>,
          {"\n"}
          {"  "}
          <span className="text-muted-foreground">role:</span>{" "}
          <span className="text-primary">"{identity.role}"</span>,
          {"\n"}
          {"  "}
          <span className="text-muted-foreground">major:</span>{" "}
          <span className="text-primary">"{identity.major}"</span>,
          {"\n"}
          {"  "}
          <span className="text-muted-foreground">institution:</span>{" "}
          <span className="text-primary">"{identity.institution}"</span>,
          {"\n"}
          {"  "}
          <span className="text-muted-foreground">portrait:</span>
        </pre>

        {/* Adrita's real AUW photo inside the code box */}
        <div className="my-3 overflow-hidden rounded-xl border border-border bg-mist">
          {imgFailed ? (
            <div className="grid aspect-[4/3] place-items-center bg-lavender-soft p-6 text-center">
              <p className="font-display text-2xl italic text-ink">{identity.name}</p>
            </div>
          ) : (
            <img
              src={identity.photoUrl}
              alt="Adrita Guha smiling next to the AUW Women empowerment mural"
              width={1200}
              height={900}
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="aspect-[4/3] w-full object-cover object-center"
            />
          )}
        </div>

        {/* Code after image containing "A little about me" */}
        <pre className="whitespace-pre-wrap break-words font-mono">
          {"  "}
          <span className="text-muted-foreground">about:</span> {"["}
        </pre>
        <div className="mt-2 space-y-2.5 pl-4 font-sans text-[0.9rem] leading-relaxed text-foreground/80">
          {about.paragraphs.map((paragraph, index) => (
            <p key={index}>
              <span className="font-mono text-xs text-muted-foreground/70">"</span>
              {paragraph}
              <span className="font-mono text-xs text-muted-foreground/70">",</span>
            </p>
          ))}
        </div>
        <pre className="mt-2 whitespace-pre-wrap break-words font-mono">
          {"  "}
          {"]"},
          {"\n"}
          {"}"};
        </pre>
      </div>
    </div>
  );
}

/** Compact single-line "How I work" strip keeping the smooth interaction without tall cards. */
function HowIWorkStrip() {
  const { pop } = useSound();
  const [selected, setSelected] = useState<(typeof about.traits)[number]["key"]>("building");
  const current = about.traits.find((trait) => trait.key === selected) ?? about.traits[0];

  return (
    <div id="about" className="mt-14 border-t border-border pt-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-xs text-plum">How I work</p>
        <div
          role="group"
          aria-label="How I work traits"
          className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
        >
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
                  "relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200",
                  active
                    ? "bg-lavender-soft text-ink"
                    : "text-muted-foreground hover:bg-mist hover:text-ink",
                )}
              >
                <Icon
                  className={cn(
                    "size-4 transition-transform duration-300",
                    active ? "scale-110 text-primary" : "text-muted-foreground",
                  )}
                />
                <span>{trait.label}</span>
                {active ? (
                  <motion.span
                    layoutId="how-i-work-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-primary"
                    aria-hidden
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 min-h-7" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={current.key}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="font-display text-base italic text-plum sm:text-lg"
          >
            “{current.echo}”
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative px-6 pb-16 pt-24 lg:px-10 lg:pb-20 lg:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: top-aligned and sticky while reading the code box */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <p className="fade-up font-mono text-sm text-plum">
              {identity.greeting}
              <span
                className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 bg-plum motion-safe:animate-[blink_1.1s_steps(1)_infinite]"
                aria-hidden
              />
            </p>

            <h1
              aria-label={identity.heading}
              className="fade-up mt-4 text-balance font-display text-[clamp(3.25rem,6.5vw,5.75rem)] font-medium leading-[1.02] tracking-tight text-ink [animation-delay:0.08s]"
            >
              I'm{" "}
              <span className="italic text-primary">Adrita.</span>
            </h1>

            <p className="fade-up mt-6 max-w-lg text-base leading-relaxed text-foreground/80 [animation-delay:0.18s] sm:text-lg">
              {identity.intro}
            </p>

            {/* Interactive typing Mitzu desk widget filling the left Hero space */}
            <TypingMitzu />
          </div>

          {/* Right column: minimalist code box framing Adrita's AUW photo + embedded bio */}
          <div className="fade-up [animation-delay:0.2s] lg:col-span-6">
            <HeroCodeBox />
          </div>
        </div>

        {/* Compact single-line "How I work" strip */}
        <HowIWorkStrip />
      </div>
    </section>
  );
}
