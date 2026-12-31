import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Palette } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  achievements,
  experience,
  interests,
  leadership,
  type Achievement,
  type ExtracurricularItem,
} from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { Reveal, Section, SectionHeading } from "./primitives";
import { isLocalCertificateUrl, useCertificatePreview, usePending, useSound } from "./providers";
import { StickyNoteWall } from "./StickyNoteWall";

const TravelGlobe3D = lazy(() =>
  import("./TravelGlobe3D").then((mod) => ({ default: mod.TravelGlobe3D })),
);

const TIMELINE_WAVE_PATH =
  "M16 0 C 26 60, 6 120, 16 180 S 6 300, 16 360 S 26 480, 16 540 S 6 660, 16 720 S 26 840, 16 900";

function TimelineDot({
  reduce,
  delay = 0,
  duration = 3,
  peak = 1.24,
  className,
}: {
  reduce: boolean;
  delay?: number;
  duration?: number;
  peak?: number;
  className: string;
}) {
  if (reduce) {
    return <span aria-hidden className={className} />;
  }
  return (
    <motion.span
      aria-hidden
      animate={{ scale: [1, peak, 1] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
      className={className}
    />
  );
}

export function Experience() {
  const reduce = useReducedMotion() ?? false;

  return (
    <Section id="experience" className="py-16 sm:py-24">
      <SectionHeading index="01" eyebrow="Experience" title={experience.heading} />

      {/* Split layout: wavy vertical timeline on the left + casual pastel sticky note wall on the right */}
      <div className="mt-12 grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="relative min-w-0 lg:col-span-7">
        {/* Continuous flowing SVG wave rail */}
        <svg
          aria-hidden
          viewBox="0 0 32 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-5 left-0 top-3 h-[calc(100%-2rem)] w-8 overflow-visible sm:left-1"
        >
          <path
            d={TIMELINE_WAVE_PATH}
            fill="none"
            stroke="var(--border)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {reduce ? null : (
            <path
              d={TIMELINE_WAVE_PATH}
              pathLength={100}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeOpacity="0.7"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="16 84"
              className="timeline-flow"
            />
          )}
        </svg>

        <div className="space-y-10">
          {/* Larger clear italic sub-label above Teaching Assistant */}
          <p className="relative pl-12 font-display text-lg font-medium italic tracking-wide text-plum sm:pl-16 sm:text-xl">
            <TimelineDot
              reduce={reduce}
              duration={3.2}
              peak={1.28}
              className="absolute left-[10px] top-1/2 size-3 -translate-y-1/2 rounded-full bg-primary shadow-xs sm:left-[14px]"
            />
            {experience.universityLabel}
          </p>

          {experience.groups.map((group, groupIndex) => (
            <Reveal key={`${group.role}-${group.organization}`} delay={0.07 * groupIndex}>
              <div className="relative pl-12 sm:pl-16">
                {/* Role node */}
                <div className="group/role relative rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-lavender hover:bg-lavender-soft/85 hover:shadow-lift sm:p-6">
                  <TimelineDot
                    reduce={reduce}
                    duration={3.4}
                    delay={groupIndex * 0.65}
                    peak={1.18}
                    className="absolute -left-[40px] top-7 size-4 rounded-full border-[3px] border-primary bg-background shadow-xs transition-colors duration-200 group-hover/role:bg-lavender sm:-left-[52px]"
                  />
                  <h3 className="font-display text-2xl font-medium leading-snug text-ink transition-colors duration-200 group-hover/role:text-primary">
                    {group.role}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-plum">{group.organization}</p>
                </div>

                {/* Connected entry nodes */}
                <ul className="mt-3 space-y-2.5">
                  {group.entries.map((entry, entryIndex) => (
                    <li
                      key={`${entry.label}-${entry.period}`}
                      className="group/node relative flex flex-col gap-1 rounded-xl border border-transparent bg-background px-4 py-3.5 transition-all duration-200 hover:translate-x-1 hover:border-lavender hover:bg-lavender-soft sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:px-5"
                    >
                      <span
                        aria-hidden
                        className="absolute -left-[26px] top-1/2 h-px w-5 -translate-y-1/2 bg-border transition-colors duration-200 group-hover/node:bg-primary/65 sm:-left-[34px] sm:w-6"
                      />
                      <TimelineDot
                        reduce={reduce}
                        duration={2.8}
                        delay={(groupIndex * 2 + entryIndex) * 0.35}
                        peak={1.25}
                        className="absolute -left-[37px] top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 border-plum/55 bg-background transition-colors duration-200 group-hover/node:border-primary group-hover/node:bg-lavender sm:-left-[49px]"
                      />
                      <p className="text-base font-medium text-ink transition-colors duration-200 group-hover/node:text-primary">
                        {entry.label}
                      </p>
                      <p className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground transition-colors duration-200 group-hover/node:text-ink">
                        {entry.period}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}

          {/* Beyond the Classroom — matching larger clear italic timeline label */}
          <Reveal delay={0.14} className="pt-2">
            <p className="relative pl-12 font-display text-lg font-medium italic tracking-wide text-plum sm:pl-16 sm:text-xl">
              <TimelineDot
                reduce={reduce}
                duration={3.2}
                delay={1.2}
                peak={1.28}
                className="absolute left-[10px] top-1/2 size-3 -translate-y-1/2 rounded-full bg-primary shadow-xs sm:left-[14px]"
              />
              {experience.beyondClassroom.heading}
            </p>

            <div className="relative mt-4 pl-12 sm:pl-16">
              <ul className="space-y-2.5">
                {experience.beyondClassroom.entries.map((entry, entryIndex) => (
                  <li
                    key={`${entry.label}-${entry.period}`}
                    className="group/node relative flex flex-col gap-1 rounded-xl border border-transparent bg-background px-4 py-3.5 transition-all duration-200 hover:translate-x-1 hover:border-lavender hover:bg-lavender-soft sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:px-5"
                  >
                    <span
                      aria-hidden
                      className="absolute -left-[26px] top-1/2 h-px w-5 -translate-y-1/2 bg-border transition-colors duration-200 group-hover/node:bg-primary/65 sm:-left-[34px] sm:w-6"
                    />
                    <TimelineDot
                      reduce={reduce}
                      duration={2.8}
                      delay={entryIndex * 0.35}
                      peak={1.25}
                      className="absolute -left-[37px] top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 border-plum/55 bg-background transition-colors duration-200 group-hover/node:border-primary group-hover/node:bg-lavender sm:-left-[49px]"
                    />
                    <p className="text-base font-medium text-ink transition-colors duration-200 group-hover/node:text-primary">
                      {entry.label}
                    </p>
                    <p className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground transition-colors duration-200 group-hover/node:text-ink">
                      {entry.period}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
        </div>

        <div className="lg:col-span-5">
          <StickyNoteWall />
        </div>
      </div>
    </Section>
  );
}

function AchievementCertificateLink({ item }: { item: Achievement }) {
  const showPending = usePending();
  const showCertificate = useCertificatePreview();
  const className =
    "mt-2.5 inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-medium text-primary underline-offset-4 transition-colors hover:text-ink hover:underline";
  return item.certificateUrl ? (
    isLocalCertificateUrl(item.certificateUrl) ? (
      <button
        type="button"
        className={className}
        aria-label={`View certificate: ${item.badge} — ${item.detail}`}
        onClick={() =>
          showCertificate({
            title: `${item.badge} — ${item.detail}`,
            url: item.certificateUrl!,
          })
        }
      >
        View certificate <ArrowUpRight className="size-3.5" aria-hidden />
      </button>
    ) : (
      <a
        href={item.certificateUrl}
        target="_blank"
        rel="noreferrer"
        className={className}
        aria-label={`View certificate: ${item.badge} — ${item.detail} (opens in a new tab)`}
      >
        View certificate <ArrowUpRight className="size-3.5" aria-hidden />
      </a>
    )
  ) : (
    <button
      type="button"
      className={className}
      aria-label={`View certificate: ${item.badge} — ${item.detail}`}
      onClick={() =>
        showPending({
          title: "Certificate link on its way",
          body: `The certificate for ${item.badge} (${item.detail}) hasn't been added yet. It will open in a new tab once added.`,
        })
      }
    >
      View certificate <ArrowUpRight className="size-3.5" aria-hidden />
    </button>
  );
}

export function Achievements() {
  return (
    <Section id="achievements" className="py-12 sm:py-16">
      <div className="mx-auto max-w-[960px]">
        <SectionHeading
          index="03"
          eyebrow="Achievements"
          title={achievements.heading}
          subtitle={achievements.subtitle}
        />

        {/* Compact Photo Story layout: centered alternating rows with uniform 3:2 photo frames */}
        <ul className="mt-8 flex flex-col gap-6 sm:gap-7">
          {achievements.items.map((item, index) => {
            const reversed = index % 2 === 1;
            return (
              <li key={`${item.badge}-${item.detail}`}>
                <Reveal delay={0.05 * index}>
                  <article
                    className={cn(
                      "group flex flex-col items-center gap-4 text-center md:flex-row md:items-center md:justify-center md:gap-9 md:text-left",
                      reversed && "md:flex-row-reverse md:text-right",
                    )}
                  >
                    {/* Uniform 3:2 medium image frame — matches Champion photo ratio cleanly, full width stacked on mobile */}
                    <div className="aspect-[3/2] w-full shrink-0 overflow-hidden rounded-[12px] border border-[#E2DFF0] bg-mist/40 shadow-[0_6px_16px_rgba(80,70,130,0.08)] md:w-[300px]">
                      {item.photoUrl ? (
                        <img
                          src={item.photoUrl}
                          alt={`${item.badge} — ${item.detail}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className={cn(
                            "size-full object-cover transition-transform duration-300 ease-out group-hover:scale-105",
                            item.photoPosition ?? "object-center",
                          )}
                        />
                      ) : null}
                    </div>

                    {/* Text block capped at 420px, right-aligned on reversed rows */}
                    <div
                      className={cn(
                        "flex max-w-[420px] flex-col items-center md:items-start",
                        reversed && "md:items-end",
                      )}
                    >
                      <h3 className="font-display text-2xl font-medium leading-tight text-primary sm:text-[1.75rem]">
                        {item.badge}
                      </h3>
                      <p className="mt-1 text-[0.95rem] font-medium leading-snug text-ink">
                        {item.detail}
                      </p>
                      {item.subtitle ? (
                        <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                          {item.subtitle}
                        </p>
                      ) : null}
                      <AchievementCertificateLink item={item} />
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}

function ExtracurricularCertificateLink({ item }: { item: ExtracurricularItem }) {
  const showPending = usePending();
  const showCertificate = useCertificatePreview();
  const className =
    "mt-2 inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-medium text-primary underline-offset-4 transition-colors hover:text-ink hover:underline";
  return item.certificateUrl ? (
    isLocalCertificateUrl(item.certificateUrl) ? (
      <button
        type="button"
        className={className}
        aria-label={`Certificate: ${item.title}`}
        onClick={(event) => {
          event.stopPropagation();
          showCertificate({
            title: `${item.title} (${item.role} · ${item.year})`,
            url: item.certificateUrl!,
          });
        }}
      >
        Certificate <ArrowUpRight className="size-3.5" aria-hidden />
      </button>
    ) : (
      <a
        href={item.certificateUrl}
        target="_blank"
        rel="noreferrer"
        onClick={(event) => event.stopPropagation()}
        className={className}
        aria-label={`Certificate: ${item.title} (opens in a new tab)`}
      >
        Certificate <ArrowUpRight className="size-3.5" aria-hidden />
      </a>
    )
  ) : (
    <button
      type="button"
      className={className}
      onClick={(event) => {
        event.stopPropagation();
        showPending({
          title: "Certificate link on its way",
          body: `The certificate link for ${item.title} hasn't been added yet. It will open in a new tab once added.`,
        });
      }}
    >
      Certificate <ArrowUpRight className="size-3.5" aria-hidden />
    </button>
  );
}

export function Leadership() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [tappedId, setTappedId] = useState<string | null>(null);

  return (
    <Section id="leadership" className="bg-lavender-soft/60 py-16 sm:py-24">
      <div className="max-w-3xl">
        <p className="eyebrow flex items-center gap-3">
          <span>07</span>
          <span className="h-px w-8 bg-plum/50" aria-hidden />
          <span>Involvement</span>
        </p>
        <h2 className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl">
          {leadership.heading}
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="hidden [@media(hover:hover)]:inline">{leadership.hintPointer}</span>
          <span className="inline [@media(hover:hover)]:hidden">{leadership.hintTouch}</span>
        </p>
      </div>

      {/* Big Type List with hairline dividers and fixed-slot zero-jump photo reveal */}
      <ul className="mt-10 divide-y divide-border/80 border-y border-border/80">
        {leadership.items.map((item, index) => {
          const hasPhoto = Boolean(item.photoUrl);
          const isActive =
            hasPhoto && (hoveredId === item.id || focusedId === item.id || tappedId === item.id);
          const tilt = item.tiltDeg ?? 2;

          return (
            <li
              key={item.id}
              onMouseEnter={() => {
                if (hasPhoto) setHoveredId(item.id);
              }}
              onMouseLeave={() => {
                if (hoveredId === item.id) setHoveredId(null);
              }}
              onFocus={() => {
                if (hasPhoto) setFocusedId(item.id);
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  if (focusedId === item.id) setFocusedId(null);
                }
              }}
              onClick={() => {
                if (!hasPhoto) return;
                setTappedId((prev) => (prev === item.id ? null : item.id));
              }}
              tabIndex={hasPhoto ? 0 : undefined}
              className={cn(
                "group relative flex min-h-[126px] flex-col justify-center py-5 transition-colors duration-200 focus-visible:outline-hidden sm:flex-row sm:items-center sm:justify-between sm:gap-6",
                hasPhoto && "cursor-pointer",
              )}
            >
              <Reveal delay={0.04 * index} className="min-w-0 flex-1">
                <h3
                  className={cn(
                    "font-display text-[1.75rem] font-normal leading-tight text-ink transition-all duration-300 ease-out",
                    isActive && "translate-x-[10px] text-primary",
                    hasPhoto && "group-hover:translate-x-[10px] group-hover:text-primary",
                  )}
                >
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {item.role} <span aria-hidden>·</span> {item.year}
                </p>
                <ExtracurricularCertificateLink item={item} />
              </Reveal>

              {/* Reserved fixed 160×110 photo slot ONLY on rows with an assigned photo (zero jump) */}
              {hasPhoto && item.photoUrl ? (
                <div className="mt-4 hidden h-[110px] w-[160px] shrink-0 items-center justify-center sm:mt-0 sm:flex">
                  <div
                    style={{
                      transform: isActive
                        ? `rotate(${tilt}deg) scale(1)`
                        : `rotate(${tilt * 0.4}deg) scale(0.94)`,
                    }}
                    className={cn(
                      "h-[110px] w-[160px] overflow-hidden rounded-[12px] border border-[#E2DFF0] bg-card shadow-[0_10px_24px_rgba(80,70,130,0.14)] transition-all duration-300 ease-out",
                      isActive ? "opacity-100" : "pointer-events-none opacity-0",
                    )}
                  >
                    <img
                      src={item.photoUrl}
                      alt={`${item.title} — ${item.role} ${item.year}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={cn("size-full object-cover", item.photoPosition ?? "object-center")}
                    />
                  </div>
                </div>
              ) : null}

              {/* Compact mobile reveal on tap — smooth expand only when tapped on small screens */}
              {hasPhoto && item.photoUrl && tappedId === item.id ? (
                <div className="mt-4 sm:hidden">
                  <div
                    style={{ transform: `rotate(${tilt * 0.7}deg)` }}
                    className="h-[110px] w-[160px] overflow-hidden rounded-[12px] border border-[#E2DFF0] bg-card shadow-[0_10px_24px_rgba(80,70,130,0.14)]"
                  >
                    <img
                      src={item.photoUrl}
                      alt={`${item.title} — ${item.role} ${item.year}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={cn("size-full object-cover", item.photoPosition ?? "object-center")}
                    />
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

const BOARD = 5;
const KNIGHT_STEPS: Array<[number, number]> = [
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [1, -2],
  [2, -1],
  [-1, -2],
  [-2, -1],
];

function ChessTile() {
  const reduce = useReducedMotion() ?? false;
  const { pop } = useSound();
  const [knight, setKnight] = useState({ row: 2, col: 2 });

  const getMoves = (pos: { row: number; col: number }) =>
    KNIGHT_STEPS.map(([dr, dc]) => ({ row: pos.row + dr, col: pos.col + dc })).filter(
      (square) => square.row >= 0 && square.row < BOARD && square.col >= 0 && square.col < BOARD,
    );

  // Knight hops automatically from square to square.
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      setKnight((prev) => {
        const choices = getMoves(prev);
        return choices[Math.floor(Math.random() * choices.length)] ?? prev;
      });
    }, 1450);
    return () => window.clearInterval(id);
  }, [reduce]);

  const moves = getMoves(knight);
  const hop = () => {
    const next = moves[Math.floor(Math.random() * moves.length)];
    if (next) setKnight(next);
    pop();
  };

  return (
    <button
      type="button"
      onClick={hop}
      aria-label="Playing Chess. Knight moves automatically; press to hop now."
      className="group flex h-full w-full flex-col justify-between rounded-[1.5rem] bg-lavender-soft p-5 text-left transition-transform duration-300 hover:-translate-y-1.5"
    >
      <div className="relative mx-auto grid aspect-square w-full max-w-[13rem] grid-cols-5 overflow-hidden rounded-2xl border border-primary/20">
        {Array.from({ length: BOARD * BOARD }, (_, i) => {
          const row = Math.floor(i / BOARD);
          const col = i % BOARD;
          const reachable = moves.some((square) => square.row === row && square.col === col);
          return (
            <span key={i} className={cn("relative", (row + col) % 2 === 0 ? "bg-background" : "bg-lavender")}>
              {reachable ? (
                <span className="absolute inset-0 m-auto size-2 rounded-full bg-primary/35 transition-opacity group-hover:opacity-100" />
              ) : null}
            </span>
          );
        })}
        <motion.span
          aria-hidden
          className="absolute grid size-1/5 place-items-center text-2xl leading-none text-primary"
          animate={{ left: `${knight.col * 20}%`, top: `${knight.row * 20}%` }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          ♞
        </motion.span>
      </div>
      <div className="mt-5">
        <h3 className="font-display text-2xl text-ink">Playing Chess</h3>
        <p className="mt-1 font-mono text-xs text-muted-foreground">auto-playing knight</p>
      </div>
    </button>
  );
}

function TravelTile() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="flex h-full w-full flex-col justify-between rounded-[1.5rem] bg-sky-soft p-5 text-left transition-transform duration-300 hover:-translate-y-1.5">
      {mounted ? (
        <Suspense
          fallback={
            <div className="mx-auto grid aspect-square w-full max-w-[13rem] place-items-center rounded-2xl bg-sky/40 font-mono text-xs text-muted-foreground">
              Loading globe…
            </div>
          }
        >
          <div className="mx-auto w-full max-w-[13rem]">
            <TravelGlobe3D />
          </div>
        </Suspense>
      ) : (
        <div className="mx-auto grid aspect-square w-full max-w-[13rem] place-items-center rounded-2xl bg-sky/40 font-mono text-xs text-muted-foreground">
          3D globe
        </div>
      )}

      <div className="mt-5">
        <h3 className="font-display text-2xl text-ink">Traveling</h3>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          drag to spin · 8 pinned destinations
        </p>
      </div>
    </div>
  );
}

const ARRANGEMENTS = [
  [
    "left-[8%] top-[10%] size-[46%] rounded-full bg-lavender",
    "right-[8%] top-[22%] size-[38%] rounded-3xl bg-sky",
    "bottom-[8%] left-[26%] size-[40%] rounded-[40%] bg-plum/60",
  ],
  [
    "left-[30%] top-[6%] size-[40%] rounded-3xl bg-sky",
    "right-[6%] bottom-[10%] size-[46%] rounded-full bg-plum/60",
    "bottom-[12%] left-[6%] size-[38%] rounded-[40%] bg-lavender",
  ],
  [
    "left-[6%] bottom-[8%] size-[44%] rounded-[40%] bg-plum/60",
    "right-[20%] top-[8%] size-[42%] rounded-full bg-lavender",
    "bottom-[20%] right-[6%] size-[36%] rounded-3xl bg-sky",
  ],
] as const;

function CreativityTile() {
  const reduce = useReducedMotion() ?? false;
  const [step, setStep] = useState(0);
  const { pop } = useSound();

  // Shapes automatically rearrange themselves smoothly.
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      setStep((value) => value + 1);
    }, 2400);
    return () => window.clearInterval(id);
  }, [reduce]);

  const shapes = ARRANGEMENTS[step % ARRANGEMENTS.length] ?? ARRANGEMENTS[0];
  return (
    <button
      type="button"
      onClick={() => {
        setStep((value) => value + 1);
        pop();
      }}
      aria-label="Creativity. Shapes rearrange automatically; press to remix now."
      className="flex h-full w-full flex-col justify-between rounded-[1.5rem] bg-mist p-5 text-left transition-transform duration-300 hover:-translate-y-1.5"
    >
      <div className="relative mx-auto aspect-square w-full max-w-[13rem]">
        {shapes.map((shape, index) => (
          <motion.span
            key={index}
            layout
            transition={{ type: "spring", stiffness: 150, damping: 18 }}
            className={cn("absolute", shape)}
            aria-hidden
          />
        ))}
        <Palette className="absolute inset-0 m-auto size-7 text-ink" aria-hidden />
      </div>
      <div className="mt-5">
        <h3 className="font-display text-2xl text-ink">Creativity</h3>
        <p className="mt-1 font-mono text-xs text-muted-foreground">auto-remixing blocks</p>
      </div>
    </button>
  );
}

export function Interests() {
  const tiles = [
    <ChessTile key="chess" />,
    <TravelTile key="travel" />,
    <CreativityTile key="creativity" />,
  ];
  return (
    <Section id="interests" className="py-16 sm:py-24">
      <div className="max-w-none">
        <p className="eyebrow flex items-center gap-3">
          <span>08</span>
          <span className="h-px w-8 bg-plum/50" aria-hidden />
          <span>Interests</span>
        </p>
        <h2 className="mt-4 font-display text-3xl font-normal leading-[1.1] tracking-tight text-ink sm:text-4xl lg:whitespace-nowrap lg:text-5xl">
          {interests.heading}
        </h2>
      </div>

      <div className="mt-10 grid items-stretch gap-4 md:grid-cols-3">
        {tiles.map((tile, index) => (
          <Reveal key={index} delay={0.08 * index} className="h-full">
            {tile}
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
