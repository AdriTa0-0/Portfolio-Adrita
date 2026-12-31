import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  clampProgress,
  computeSplashFrame,
  SPLASH_COLORS,
  SPLASH_COLS,
  SPLASH_DURATION_MS,
  SPLASH_PATH,
  SPLASH_ROWS,
} from "@/lib/chess-splash";
import { cn } from "@/lib/utils";

/** Solid crisp black chess knight glyph SVG so color (#000) and size stay uniform across devices. */
function KnightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 45 45"
      fill={SPLASH_COLORS.piece}
      aria-hidden
      className={className}
    >
      <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
      <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
      <circle cx="9.5" cy="25.5" r="0.9" fill={SPLASH_COLORS.background} />
      <path
        d="M15 15.5c-.4 1.5-1.3 2.5-1.9 2.9-.5.3.2.8.8.4 1.1-.6 1.8-1.8 2.1-3.1.1-.5-.8-.8-1-.2z"
        fill={SPLASH_COLORS.background}
      />
      <rect x="11" y="38.2" width="29" height="3.2" rx="1.6" />
    </svg>
  );
}

/** Solid crisp black chess pawn handle SVG for the interactive loading bar. */
function PawnIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 45 45"
      fill={SPLASH_COLORS.piece}
      aria-hidden
      className={className}
    >
      <path d="M22.5 9a4 4 0 0 0-3.2 6.4 6.5 6.5 0 0 0-2.8 5.3c0 2 .9 3.8 2.3 5-3 1.2-7.3 5.5-7.3 13.3h22c0-7.8-4.3-12.1-7.3-13.3 1.4-1.2 2.3-3 2.3-5a6.5 6.5 0 0 0-2.8-5.3A4 4 0 0 0 22.5 9z" />
      <rect x="10" y="37.5" width="25" height="3.5" rx="1.75" />
    </svg>
  );
}

/**
 * Interactive 6x3 chess-themed loading screen (~3.5s).
 * A black knight hops in L-shapes across six squares leaving each letter of "adrita",
 * then the board fades, the letters align into the name, and the knight morphs into
 * the final dot. Visitors can drag the pawn handle forward or backward; there is no
 * click-to-skip. Under prefers-reduced-motion, a calm simple fade is shown instead.
 */
export function IntroSplash() {
  const reduce = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const draggingRef = useRef(false);
  const finishedRef = useRef(false);
  const rafRef = useRef(0);

  const completeSplash = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    progressRef.current = 1;
    setProgress(1);
    window.setTimeout(() => setVisible(false), 180);
  }, []);

  // Simple fade-out only when prefers-reduced-motion is enabled.
  useEffect(() => {
    if (!reduce) return;
    const tid = window.setTimeout(() => setVisible(false), 900);
    return () => window.clearTimeout(tid);
  }, [reduce]);

  // Smooth ~3.5s auto-progression that pauses cleanly while dragging the pawn handle.
  useEffect(() => {
    if (reduce) return;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (!draggingRef.current && !finishedRef.current) {
        const next = clampProgress(progressRef.current + dt / SPLASH_DURATION_MS);
        progressRef.current = next;
        setProgress(next);
        if (next >= 1) {
          completeSplash();
          return;
        }
      }
      if (!finishedRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [completeSplash, reduce]);

  const scrubFromClientX = useCallback((clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = clampProgress((clientX - rect.left) / rect.width);
    progressRef.current = next;
    setProgress(next);
  }, []);

  const onBarPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (finishedRef.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    setDragging(true);
    scrubFromClientX(event.clientX);
  };

  const onBarPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubFromClientX(event.clientX);
  };

  const onBarPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (progressRef.current >= 0.995) {
      completeSplash();
    }
  };

  const frame = useMemo(() => computeSplashFrame(progress), [progress]);

  // Final centered horizontal slot targets (as % of the 6x3 board container) for "adrita" + "."
  // Leaves balanced padding across the board width so every glyph reads crisply on mobile.
  const lineTargets = useMemo(() => {
    const letters = SPLASH_PATH.map((_, i) => ({
      leftPct: 16 + i * 12.2,
      topPct: 50,
    }));
    return {
      letters,
      dot: { leftPct: 86.2, topPct: 62 },
    };
  }, []);

  const squares = useMemo(() => {
    const list: Array<{ row: number; col: number; key: string }> = [];
    for (let row = 0; row < SPLASH_ROWS; row += 1) {
      for (let col = 0; col < SPLASH_COLS; col += 1) {
        list.push({ row, col, key: `${row}-${col}` });
      }
    }
    return list;
  }, []);

  const knightCenterLeft = ((frame.knightPos.col + 0.5) / SPLASH_COLS) * 100;
  const knightCenterTop = ((frame.knightPos.row + 0.5) / SPLASH_ROWS) * 100;
  const knightLeft =
    knightCenterLeft + (lineTargets.dot.leftPct - knightCenterLeft) * frame.assembleProgress;
  const knightTop =
    knightCenterTop + (lineTargets.dot.topPct - knightCenterTop) * frame.assembleProgress;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Loading Adrita's portfolio"
          initial={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: "-100%" }}
          transition={
            reduce
              ? { duration: 0.45, ease: "easeOut" }
              : { duration: 0.65, ease: [0.65, 0, 0.35, 1] }
          }
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 select-none"
          style={{ backgroundColor: SPLASH_COLORS.background }}
        >
          {reduce ? (
            <div className="text-center">
              <p
                className="font-mono text-sm tracking-wide"
                style={{ color: SPLASH_COLORS.accent }}
              >
                hello, world!
              </p>
              <p
                className="mt-3 font-display text-5xl font-medium italic tracking-tight sm:text-6xl"
                style={{ color: SPLASH_COLORS.name }}
              >
                adrita
                <span style={{ color: SPLASH_COLORS.dot }}>.</span>
              </p>
            </div>
          ) : (
            <div className="flex w-full max-w-[360px] flex-col items-center">
              {/* Top greeting */}
              <p
                className="mb-6 font-mono text-sm tracking-wide sm:text-base"
                style={{ color: SPLASH_COLORS.accent }}
              >
                hello, world!
              </p>

              {/* 6x3 Chessboard stage where letters drop and then align into "adrita." */}
              <div className="relative aspect-[2/1] w-full">
                {/* Fading 6x3 grid */}
                <div
                  aria-hidden
                  style={{
                    opacity: frame.boardOpacity,
                    borderColor: `${SPLASH_COLORS.accent}2e`,
                  }}
                  className="grid size-full grid-cols-6 grid-rows-3 overflow-hidden rounded-xl border transition-opacity duration-75"
                >
                  {squares.map(({ row, col, key }) => {
                    const isDark = (row + col) % 2 === 1;
                    return (
                      <div
                        key={key}
                        style={{
                          backgroundColor: isDark ? `${SPLASH_COLORS.accent}18` : "#ffffff",
                        }}
                      />
                    );
                  })}
                </div>

                {/* Stamped letters gliding into the aligned wordmark */}
                {SPLASH_PATH.map((step, index) => {
                  const revealed = index < frame.revealedCount;
                  const fromLeft = ((step.square.col + 0.5) / SPLASH_COLS) * 100;
                  const fromTop = ((step.square.row + 0.5) / SPLASH_ROWS) * 100;
                  const target = lineTargets.letters[index]!;
                  const left = fromLeft + (target.leftPct - fromLeft) * frame.assembleProgress;
                  const top = fromTop + (target.topPct - fromTop) * frame.assembleProgress;
                  const scale = revealed ? 1 + frame.assembleProgress * 0.24 : 0.4;

                  return (
                    <span
                      key={`${step.letter}-${index}`}
                      aria-hidden
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                        opacity: revealed ? 1 : 0,
                        transform: `translate(-50%, -50%) scale(${scale.toFixed(3)})`,
                        color: SPLASH_COLORS.name,
                      }}
                      className="pointer-events-none absolute font-display text-3xl font-medium italic leading-none tracking-tight sm:text-4xl"
                    >
                      {step.letter}
                    </span>
                  );
                })}

                {/* Black knight making L-moves, then morphing into the trailing dot (#635b8c) */}
                <span
                  aria-hidden
                  style={{
                    left: `${knightLeft}%`,
                    top: `${knightTop}%`,
                    transform: `translate(-50%, calc(-50% - ${(frame.knightHop * 14).toFixed(1)}px))`,
                  }}
                  className="pointer-events-none absolute grid size-10 place-items-center sm:size-11"
                >
                  <span
                    style={{
                      opacity: 1 - frame.dotMorph,
                      transform: `scale(${(1 - frame.dotMorph * 0.55 + frame.knightHop * 0.14).toFixed(3)})`,
                    }}
                    className="grid size-full place-items-center"
                  >
                    <KnightIcon className="size-8 sm:size-9" />
                  </span>
                  <span
                    style={{
                      backgroundColor: SPLASH_COLORS.dot,
                      opacity: frame.dotMorph,
                      transform: `scale(${(0.4 + frame.dotMorph * 0.6).toFixed(3)})`,
                    }}
                    className="absolute size-2.5 rounded-full sm:size-3"
                  />
                </span>
              </div>

              {/* Interactive progress bar with draggable black pawn handle */}
              <div className="mt-9 w-full max-w-[260px]">
                <div
                  ref={trackRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Loading progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={frame.percent}
                  onPointerDown={onBarPointerDown}
                  onPointerMove={onBarPointerMove}
                  onPointerUp={onBarPointerUp}
                  onPointerCancel={onBarPointerUp}
                  className="group relative flex h-8 w-full cursor-pointer touch-none items-center"
                >
                  {/* Track */}
                  <div
                    className="relative h-1 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: `${SPLASH_COLORS.accent}24` }}
                  >
                    <div
                      className="h-full origin-left rounded-full"
                      style={{
                        backgroundColor: SPLASH_COLORS.accent,
                        width: `${(frame.progress * 100).toFixed(2)}%`,
                      }}
                    />
                  </div>

                  {/* Black pawn handle — grows smoothly on hover or touch/drag */}
                  <div
                    style={{ left: `${(frame.progress * 100).toFixed(2)}%` }}
                    className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                  >
                    <span
                      className={cn(
                        "grid size-7 place-items-center transition-transform duration-150 ease-out group-hover:scale-125",
                        dragging && "scale-[1.35]",
                      )}
                    >
                      <PawnIcon className="size-6 drop-shadow-xs" />
                    </span>
                  </div>
                </div>

                {/* Loading percentage label */}
                <p
                  className="mt-2 text-center font-mono text-xs tabular-nums tracking-wide"
                  style={{ color: SPLASH_COLORS.accent }}
                >
                  loading… {frame.percent}%
                </p>
              </div>
            </div>
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
