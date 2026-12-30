import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Award, Medal, Palette, Plane, Trophy } from "lucide-react";
import { useRef, useState } from "react";
import { achievements, experience, interests, leadership, type Achievement } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { Reveal, Section, SectionHeading } from "./primitives";
import { usePending, useSound } from "./providers";

export function Experience() {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 75%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <Section id="experience">
      <SectionHeading index="06" eyebrow="Experience" title={experience.heading} />
      <ol ref={list} className="relative mt-16 space-y-6 pl-10 sm:pl-0">
        <span className="absolute bottom-0 left-3 top-0 w-px bg-border sm:left-1/2" aria-hidden />
        <motion.span
          className="absolute bottom-0 left-3 top-0 w-px origin-top bg-primary sm:left-1/2"
          style={{ scaleY: progress }}
          aria-hidden
        />
        {experience.items.map((item, index) => {
          const right = index % 2 === 1;
          return (
            <li key={`${item.year}-${item.role}-${item.detail ?? ""}`} className="relative sm:grid sm:grid-cols-2 sm:gap-16">
              <span
                className="absolute -left-10 top-7 grid size-6 place-items-center rounded-full border border-primary bg-background sm:left-1/2 sm:-translate-x-1/2"
                aria-hidden
              >
                <span className="size-2 rounded-full bg-primary" />
              </span>
              <Reveal className={cn(right && "sm:col-start-2")} y={20}>
                <article
                  tabIndex={0}
                  className={cn(
                    "group rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-soft focus-visible:border-primary sm:p-8",
                    !right && "sm:text-right",
                  )}
                >
                  <p className="font-display text-5xl italic leading-none text-lavender transition-colors duration-300 group-hover:text-primary">
                    {item.year}
                  </p>
                  <h3 className="mt-4 font-display text-2xl text-ink">{item.role}</h3>
                  {item.detail ? <p className="mt-1 text-lg text-muted-foreground">{item.detail}</p> : null}
                </article>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

const filters = [
  { key: "all", label: "All" },
  { key: "now", label: "Ongoing" },
  { key: "past", label: "Earlier" },
] as const;

export function Leadership() {
  const { pop } = useSound();
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const items = leadership.items.filter((item) => (filter === "all" ? true : filter === "now" ? item.ongoing : !item.ongoing));

  return (
    <Section id="leadership" className="bg-lavender-soft">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHeading index="07" eyebrow="Leadership & community" title={leadership.heading} />
        <div role="group" aria-label="Filter roles" className="flex gap-1 rounded-full bg-background p-1">
          {filters.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={filter === option.key}
              onClick={() => {
                setFilter(option.key);
                pop();
              }}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                filter === option.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-ink",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {items.map((item) => (
            <motion.li
              key={`${item.org}-${item.role}`}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.3 }}
              whileHover={{ y: -6 }}
              className="flex min-h-52 flex-col justify-between rounded-3xl bg-background p-6 shadow-soft"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">{item.period}</p>
                {item.ongoing ? (
                  <span className="flex items-center gap-1.5 rounded-full bg-sky-soft px-2.5 py-1 text-xs text-secondary-foreground">
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden /> Now
                  </span>
                ) : null}
              </div>
              <div className="mt-8">
                <h3 className="font-display text-2xl leading-tight text-ink">{item.role}</h3>
                <p className="mt-1 text-muted-foreground">{item.org}</p>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </Section>
  );
}

function CertificateButton({ item, inverted = false }: { item: Achievement; inverted?: boolean }) {
  const showPending = usePending();
  const className = cn(
    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
    inverted ? "border-primary-foreground/40 hover:bg-primary-foreground/10" : "border-primary/25 text-ink hover:bg-lavender-soft",
  );
  return item.certificateUrl ? (
    <a href={item.certificateUrl} target="_blank" rel="noreferrer" className={className} aria-label={`View certificate: ${item.title} (opens in a new tab)`}>
      <Award className="size-4" /> View Certificate
    </a>
  ) : (
    <button
      type="button"
      className={className}
      aria-label={`View certificate: ${item.title}`}
      onClick={() => showPending({ title: "Certificate on its way", body: `The certificate for ${item.title} hasn't been uploaded yet. It will open here once it is.` })}
    >
      <Award className="size-4" /> View Certificate
    </button>
  );
}

export function Achievements() {
  const prominent = achievements.items.filter((item) => item.prominent);
  const others = achievements.items.filter((item) => !item.prominent);

  return (
    <Section id="achievements">
      <SectionHeading index="08" eyebrow="Achievements" title={achievements.heading} subtitle={achievements.subtitle} />
      <div className="mt-14 grid gap-5 lg:grid-cols-2">
        {prominent.map((item, index) => {
          const inverted = index === 0;
          const Icon = inverted ? Trophy : Medal;
          return (
            <Reveal key={item.title} delay={0.1 * index}>
              <article
                className={cn(
                  "grain relative flex h-full min-h-80 flex-col justify-between overflow-hidden rounded-[2.5rem] p-8 sm:p-10",
                  inverted ? "bg-primary text-primary-foreground" : "bg-sky text-ink",
                )}
              >
                <Icon className="relative size-12 transition-transform duration-700 hover:rotate-[360deg]" aria-hidden />
                <div className="relative mt-12">
                  <p className="font-display text-5xl italic leading-none sm:text-6xl">{item.lines[0]?.replace(/\.$/, "")}</p>
                  <h3 className="mt-4 text-xl font-medium">{item.title}</h3>
                  <div className="mt-6">
                    <CertificateButton item={item} inverted={inverted} />
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
      <ul className="mt-5 grid gap-5 sm:grid-cols-2">
        {others.map((item, index) => (
          <li key={item.title}>
            <Reveal delay={0.06 * index} className="h-full">
              <article className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-border bg-card p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
                <div>
                  <h3 className="font-display text-2xl leading-tight text-ink">{item.title}</h3>
                  {item.lines.map((line) => (
                    <p key={line} className="mt-1.5 text-muted-foreground">{line}</p>
                  ))}
                </div>
                <div>
                  <CertificateButton item={item} />
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

const BOARD = 5;
const KNIGHT_STEPS: Array<[number, number]> = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];

function ChessTile() {
  const { pop } = useSound();
  const [knight, setKnight] = useState({ row: 2, col: 2 });
  const moves = KNIGHT_STEPS.map(([dr, dc]) => ({ row: knight.row + dr, col: knight.col + dc })).filter(
    (square) => square.row >= 0 && square.row < BOARD && square.col >= 0 && square.col < BOARD,
  );
  const hop = () => {
    const next = moves[Math.floor(Math.random() * moves.length)];
    if (next) setKnight(next);
    pop();
  };
  return (
    <button type="button" onClick={hop} aria-label="Chess. Press to move the knight." className="group block w-full rounded-[2rem] bg-lavender-soft p-7 text-left">
      <div className="relative mx-auto grid aspect-square w-full max-w-56 grid-cols-5 overflow-hidden rounded-2xl border border-primary/20">
        {Array.from({ length: BOARD * BOARD }, (_, i) => {
          const row = Math.floor(i / BOARD);
          const col = i % BOARD;
          const reachable = moves.some((square) => square.row === row && square.col === col);
          return (
            <span key={i} className={cn("relative", (row + col) % 2 === 0 ? "bg-background" : "bg-lavender")}>
              {reachable ? <span className="absolute inset-0 m-auto size-2 rounded-full bg-primary/40 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" /> : null}
            </span>
          );
        })}
        <motion.span
          aria-hidden
          className="absolute grid size-1/5 place-items-center text-3xl leading-none text-primary"
          animate={{ left: `${knight.col * 20}%`, top: `${knight.row * 20}%` }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          ♞
        </motion.span>
      </div>
      <h3 className="mt-7 font-display text-3xl text-ink">Chess</h3>
      <p className="mt-1 font-mono text-xs text-muted-foreground">tap to move the knight</p>
    </button>
  );
}

function TravelTile() {
  const reduce = useReducedMotion();
  const [trip, setTrip] = useState(0);
  const { pop } = useSound();
  return (
    <button
      type="button"
      onClick={() => {
        setTrip((value) => value + 1);
        pop();
      }}
      aria-label="Travel. Press to send the plane on a trip."
      className="block w-full rounded-[2rem] bg-sky-soft p-7 text-left"
    >
      <div className="relative mx-auto aspect-square w-full max-w-56">
        <svg viewBox="0 0 200 200" className="size-full" fill="none" aria-hidden>
          <path d="M20 160 C 50 60, 90 180, 120 90 S 170 30, 185 40" className="stroke-plum/50" strokeWidth="1.5" strokeDasharray="4 8" />
          <circle cx="20" cy="160" r="5" className="fill-primary" />
          <circle cx="185" cy="40" r="5" className="fill-plum" />
        </svg>
        <motion.span
          key={trip}
          aria-hidden
          className="absolute left-0 top-0 text-primary"
          style={{ offsetPath: "path('M22 176 C 56 66, 100 198, 134 99 S 190 33, 206 44')", offsetRotate: "auto 45deg" }}
          initial={{ offsetDistance: trip === 0 ? "100%" : "0%" }}
          animate={{ offsetDistance: "100%" }}
          transition={{ duration: reduce ? 0 : 2.2, ease: "easeInOut" }}
        >
          <Plane className="size-7 -translate-x-1/2 -translate-y-1/2" />
        </motion.span>
      </div>
      <h3 className="mt-7 font-display text-3xl text-ink">Travel</h3>
      <p className="mt-1 font-mono text-xs text-muted-foreground">tap for take-off</p>
    </button>
  );
}

const ARRANGEMENTS = [
  ["left-[8%] top-[10%] size-[46%] rounded-full bg-lavender", "right-[8%] top-[22%] size-[38%] rounded-3xl bg-sky", "bottom-[8%] left-[26%] size-[40%] rounded-[40%] bg-plum/60"],
  ["left-[30%] top-[6%] size-[40%] rounded-3xl bg-sky", "right-[6%] bottom-[10%] size-[46%] rounded-full bg-plum/60", "bottom-[12%] left-[6%] size-[38%] rounded-[40%] bg-lavender"],
  ["left-[6%] bottom-[8%] size-[44%] rounded-[40%] bg-plum/60", "right-[20%] top-[8%] size-[42%] rounded-full bg-lavender", "bottom-[20%] right-[6%] size-[36%] rounded-3xl bg-sky"],
] as const;

function CreativityTile() {
  const [step, setStep] = useState(0);
  const { pop } = useSound();
  const shapes = ARRANGEMENTS[step % ARRANGEMENTS.length] ?? ARRANGEMENTS[0];
  return (
    <button
      type="button"
      onClick={() => {
        setStep((value) => value + 1);
        pop();
      }}
      aria-label="Creativity. Press to rearrange the shapes."
      className="block w-full rounded-[2rem] bg-mist p-7 text-left"
    >
      <div className="relative mx-auto aspect-square w-full max-w-56">
        {shapes.map((shape, index) => (
          <motion.span key={index} layout transition={{ type: "spring", stiffness: 160, damping: 18 }} className={cn("absolute", shape)} aria-hidden />
        ))}
        <Palette className="absolute inset-0 m-auto size-8 text-ink" aria-hidden />
      </div>
      <h3 className="mt-7 font-display text-3xl text-ink">Creativity</h3>
      <p className="mt-1 font-mono text-xs text-muted-foreground">tap to remix</p>
    </button>
  );
}

export function Interests() {
  const tiles = [<ChessTile key="chess" />, <TravelTile key="travel" />, <CreativityTile key="creativity" />];
  return (
    <Section id="interests">
      <SectionHeading index="09" eyebrow="Interests" title={interests.heading} />
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {tiles.map((tile, index) => (
          <Reveal key={index} delay={0.08 * index} className={cn(index === 1 && "md:mt-10")}>
            <div className="transition-transform duration-300 hover:-translate-y-1.5">{tile}</div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
