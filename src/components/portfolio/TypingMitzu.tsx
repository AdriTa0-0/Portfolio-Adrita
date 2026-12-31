import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import happyFaceUrl from "@/assets/mitzu-happy-face.png";
import happyPawLeftUrl from "@/assets/mitzu-happy-paw-l.png";
import happyPawRightUrl from "@/assets/mitzu-happy-paw-r.png";
import { computePupilVector, lerpValue } from "@/lib/radial-nav";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";

type KeyPopup = {
  id: number;
  label: string;
  xPct: number;
};

const POP_KEYS = ["A", "D", "R", "I", "T", "A", "{", "}", "C", "S", ";", "✓"] as const;

// Keyboard flipped 180° to face Mitzu: spacebar row sits at the TOP closest to her paws,
// while the number/accent row faces the visitor at the BOTTOM.
const CAT_FACING_KEY_ROWS: ReadonlyArray<
  ReadonlyArray<{ w: string; accent?: "lavender" | "amber" | "plum" }>
> = [
  [
    { w: "w-3.5", accent: "lavender" },
    { w: "w-3.5", accent: "amber" },
    { w: "w-3.5" },
    { w: "w-14" },
    { w: "w-3.5" },
    { w: "w-3.5", accent: "lavender" },
  ],
  [
    { w: "w-4.5", accent: "amber" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-4.5", accent: "plum" },
  ],
  [
    { w: "w-3.5" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-4", accent: "amber" },
  ],
  [
    { w: "w-4", accent: "lavender" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3" },
    { w: "w-3.5" },
  ],
];

// Exact eye aperture centers in the 424x492 cropped happy Mitzu sprite.
const LEFT_EYE = { cx: 108.87, cy: 157.09, rx: 22.5, ry: 16.5 };
const RIGHT_EYE = { cx: 204.76, cy: 156.59, rx: 22.5, ry: 16.5 };

function formatClock(date: Date): { hh: string; mm: string; colonOn: boolean } {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return { hh, mm, colonOn: date.getSeconds() % 2 === 0 };
}

/**
 * Compact, centered Hero desk scene featuring a smiling glasses-free Mitzu.
 * Her real fluffy front paws sit visually ON TOP of a 180°-rotated, tilted 3D
 * mechanical keyboard facing her side. Moving the cursor near pauses typing
 * and smoothly glides her glossy live pupils toward the pointer at 60fps;
 * when the cursor leaves, her gaze eases gently downward and typing resumes.
 */
export function TypingMitzu() {
  const reduce = useReducedMotion() ?? false;
  const { meow, pop } = useSound();

  const stageRef = useRef<HTMLDivElement>(null);
  const leftIrisRef = useRef<SVGGElement>(null);
  const rightIrisRef = useRef<SVGGElement>(null);

  const [clock, setClock] = useState<{ hh: string; mm: string; colonOn: boolean } | null>(null);
  const [cursorNear, setCursorNear] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [activeKey, setActiveKey] = useState<{ row: number; col: number } | null>(null);
  const [popups, setPopups] = useState<KeyPopup[]>([]);

  const targetRef = useRef({ x: 0, y: 3.3 });
  const currentRef = useRef({ x: 0, y: 3.3 });
  const nearRef = useRef(false);
  const seqRef = useRef(0);
  const letterIdxRef = useRef(0);
  const turboTimerRef = useRef(0);
  const popupTimersRef = useRef<number[]>([]);

  const isTyping = !reduce && !cursorNear;

  // Live visitor local clock (client-hydrated).
  useEffect(() => {
    setClock(formatClock(new Date()));
    const id = window.setInterval(() => setClock(formatClock(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Continuous 60fps damped eyeball rotation toward cursor (or down at keyboard when away).
  useEffect(() => {
    const applyTransform = (x: number, y: number) => {
      const t = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (leftIrisRef.current) leftIrisRef.current.style.transform = t;
      if (rightIrisRef.current) rightIrisRef.current.style.transform = t;
    };

    applyTransform(currentRef.current.x, currentRef.current.y);

    if (reduce) {
      applyTransform(0, 2.2);
      return;
    }

    let rafId = 0;
    const tick = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      cur.x = lerpValue(cur.x, tgt.x, 0.13);
      cur.y = lerpValue(cur.y, tgt.y, 0.13);
      applyTransform(cur.x, cur.y);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.44;
      const cy = rect.top + rect.height * 0.34;
      const next = computePupilVector(event.clientX - cx, event.clientY - cy, 230, 7.6, 4.4);
      targetRef.current = { x: next.x, y: next.y };
      if (nearRef.current !== next.isNear) {
        nearRef.current = next.isNear;
        setCursorNear(next.isNear);
        if (next.isNear) setActiveKey(null);
      }
    };

    const onWindowLeave = () => {
      targetRef.current = { x: 0, y: 3.3 };
      if (nearRef.current) {
        nearRef.current = false;
        setCursorNear(false);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onWindowLeave);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onWindowLeave);
    };
  }, [reduce]);

  // Key press depressions & floating keycaps run strictly while actively typing.
  useEffect(() => {
    if (!isTyping) return;
    const intervalMs = turbo ? 230 : 540;
    const id = window.setInterval(() => {
      const sideLeft = seqRef.current % 2 === 0;
      const row = Math.floor(Math.random() * 2);
      const col = sideLeft
        ? row === 0
          ? 2 + Math.floor(Math.random() * 2)
          : 2 + Math.floor(Math.random() * 3)
        : row === 0
          ? 3 + Math.floor(Math.random() * 2)
          : 5 + Math.floor(Math.random() * 3);
      setActiveKey({ row, col });

      const label = POP_KEYS[letterIdxRef.current % POP_KEYS.length] ?? "T";
      letterIdxRef.current += 1;
      const popupId = ++seqRef.current;
      const xPct = sideLeft ? 30 + Math.random() * 14 : 56 + Math.random() * 14;

      setPopups((prev) => [...prev.slice(-2), { id: popupId, label, xPct }]);
      const tid = window.setTimeout(() => {
        setPopups((prev) => prev.filter((item) => item.id !== popupId));
      }, 860);
      popupTimersRef.current.push(tid);
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [isTyping, turbo]);

  useEffect(() => {
    return () => {
      window.clearTimeout(turboTimerRef.current);
      for (const tid of popupTimersRef.current) window.clearTimeout(tid);
      popupTimersRef.current = [];
    };
  }, []);

  const triggerPetOrBurst = () => {
    pop();
    meow();
    setTurbo(true);
    window.clearTimeout(turboTimerRef.current);
    turboTimerRef.current = window.setTimeout(() => setTurbo(false), 2000);
  };

  return (
    <div
      ref={stageRef}
      className="fade-up mx-auto mt-6 w-full max-w-[330px] [animation-delay:0.26s]"
    >
      <button
        type="button"
        onClick={triggerPetOrBurst}
        aria-label="Smiling Mitzu typing at her desk. Move cursor near to get her attention, or click her."
        className="group relative flex w-full cursor-pointer flex-col items-center rounded-2xl px-2 pb-2 pt-1 text-left focus-visible:outline-2 focus-visible:outline-ring"
      >
        {/* Happy smiling Mitzu (rock-still head & body) with live SVG eyeballs behind her real lashes */}
        <div className="relative z-20 -mb-[30px] aspect-[424/492] w-[158px] sm:w-[170px]">
          <svg
            viewBox="0 0 424 492"
            aria-hidden
            className="pointer-events-none absolute inset-0 size-full"
          >
            <defs>
              <radialGradient id="mitzuSclera" cx="50%" cy="60%" r="55%">
                <stop offset="0%" stopColor="#fdfdff" />
                <stop offset="72%" stopColor="#eff3fa" />
                <stop offset="100%" stopColor="#cfd8e8" />
              </radialGradient>
              <radialGradient id="mitzuIris" cx="42%" cy="38%" r="62%">
                <stop offset="0%" stopColor="#8ed4ff" />
                <stop offset="48%" stopColor="#3c92df" />
                <stop offset="88%" stopColor="#1b5494" />
                <stop offset="100%" stopColor="#133a69" />
              </radialGradient>
              <clipPath id="mitzuLeftEyeClip">
                <ellipse cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} rx={LEFT_EYE.rx} ry={LEFT_EYE.ry} />
              </clipPath>
              <clipPath id="mitzuRightEyeClip">
                <ellipse cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} rx={RIGHT_EYE.rx} ry={RIGHT_EYE.ry} />
              </clipPath>
            </defs>

            {/* Left eye socket + smooth live iris */}
            <ellipse
              cx={LEFT_EYE.cx}
              cy={LEFT_EYE.cy}
              rx={LEFT_EYE.rx}
              ry={LEFT_EYE.ry}
              fill="url(#mitzuSclera)"
            />
            <g clipPath="url(#mitzuLeftEyeClip)">
              <g ref={leftIrisRef}>
                <circle cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} r={11.8} fill="url(#mitzuIris)" />
                <circle cx={LEFT_EYE.cx} cy={LEFT_EYE.cy + 0.4} r={6.2} fill="#10182b" />
                <circle cx={LEFT_EYE.cx - 3.6} cy={LEFT_EYE.cy - 3.6} r={3.1} fill="#ffffff" />
                <circle cx={LEFT_EYE.cx + 3.4} cy={LEFT_EYE.cy + 3.4} r={1.35} fill="#e8f5ff" />
              </g>
            </g>

            {/* Right eye socket + smooth live iris */}
            <ellipse
              cx={RIGHT_EYE.cx}
              cy={RIGHT_EYE.cy}
              rx={RIGHT_EYE.rx}
              ry={RIGHT_EYE.ry}
              fill="url(#mitzuSclera)"
            />
            <g clipPath="url(#mitzuRightEyeClip)">
              <g ref={rightIrisRef}>
                <circle cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} r={11.8} fill="url(#mitzuIris)" />
                <circle cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy + 0.4} r={6.2} fill="#10182b" />
                <circle cx={RIGHT_EYE.cx - 3.6} cy={RIGHT_EYE.cy - 3.6} r={3.1} fill="#ffffff" />
                <circle cx={RIGHT_EYE.cx + 3.4} cy={RIGHT_EYE.cy + 3.4} r={1.35} fill="#e8f5ff" />
              </g>
            </g>
          </svg>

          {/* Real happy face, eyelashes, cheeks, smile, bowtie, daisy, tail & lower body */}
          <img
            src={happyFaceUrl}
            alt=""
            width={424}
            height={492}
            draggable={false}
            referrerPolicy="no-referrer"
            className="pointer-events-none relative z-10 size-full select-none object-contain object-bottom"
          />

          {/* Subtle playful whisper bubble */}
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute -right-4 top-6 z-20 rounded-full border border-border bg-card/95 px-2 py-0.5 font-mono text-[9.5px] text-plum shadow-xs transition-opacity duration-200",
              cursorNear ? "opacity-100" : "opacity-0 group-hover:opacity-100",
            )}
          >
            {cursorNear ? "meow? ♡" : turbo ? "tap tap!" : "typing…"}
          </span>
        </div>

        {/* Desk row: mouse pad (left) + 180° cat-facing tilted keyboard (center) + live clock (right) */}
        <div className="relative z-30 flex w-full items-end justify-center gap-2 sm:gap-2.5">
          {/* Simple rounded mouse on a soft pastel pad */}
          <div aria-hidden className="relative mb-1.5 flex shrink-0 flex-col items-center">
            <div className="relative flex h-5 w-10 items-center justify-center rounded-full border border-[#e6b9ae] bg-[#f4d4ca] shadow-[0_2.5px_0_#d8a496]">
              <span className="absolute left-1.5 top-1 size-1 rounded-full bg-[#8fb88f]" />
              <div className="relative -mt-2.5 h-6 w-4 rounded-[8px] border border-[#cfc9de] bg-[#faf9fd] shadow-[0_3px_5px_-2px_rgba(22,19,40,0.22)]">
                <span className="absolute left-1/2 top-1 h-1.5 w-0.5 -translate-x-1/2 rounded-full bg-plum/55" />
                <span className="absolute inset-x-0 top-3 h-px bg-border" />
              </div>
            </div>
          </div>

          {/* Cat-facing 180° mechanical keyboard with Mitzu's REAL fluffy paws ON TOP of the keys */}
          <div aria-hidden className="relative shrink-0 pt-2">
            {/* Popped floating keycaps */}
            {popups.map((popup) => (
              <span
                key={popup.id}
                style={{ left: `${popup.xPct}%` }}
                className="pointer-events-none absolute -top-2 z-40 grid size-5.5 place-items-center rounded-md border border-[#cfc9de] bg-[#fafafc] font-mono text-[10px] font-semibold text-ink shadow-[0_2px_0_#cbc5de,0_6px_12px_-4px_rgba(22,19,40,0.22)] motion-safe:animate-[key-pop_0.84s_ease-out_forwards]"
              >
                {popup.label}
              </span>
            ))}

            {/* Keyboard chassis tilted away toward Mitzu (spacebar at top nearest her!) */}
            <div className="relative [perspective:320px]">
              <div
                className="relative flex flex-col gap-[3px] rounded-xl border border-[#2d2742] bg-[#433c5d] p-1.5 pb-2 shadow-[0_6px_0_#2a243d,0_12px_20px_-10px_rgba(22,19,40,0.38)]"
                style={{ transform: "rotateX(40deg)", transformOrigin: "bottom center" }}
              >
                {CAT_FACING_KEY_ROWS.map((row, rIdx) => (
                  <div key={rIdx} className="flex items-center justify-center gap-[3px]">
                    {row.map((key, cIdx) => {
                      const pressed = isTyping && activeKey?.row === rIdx && activeKey?.col === cIdx;
                      return (
                        <span
                          key={cIdx}
                          className={cn(
                            "h-2.5 rounded-[3px] transition-transform duration-100",
                            key.w,
                            key.accent === "amber"
                              ? "bg-[#e8be6a] shadow-[0_1.5px_0_#bd923f]"
                              : key.accent === "lavender"
                                ? "bg-[#cbc3ee] shadow-[0_1.5px_0_#9b90cb]"
                                : key.accent === "plum"
                                  ? "bg-[#a99fd1] shadow-[0_1.5px_0_#7d73a8]"
                                  : "bg-[#f3f1f8] shadow-[0_1.5px_0_#c9c4d8]",
                            pressed && "translate-y-[1.5px] shadow-none",
                          )}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Foreground real fluffy front paws resting clearly ON TOP of the upper key rows */}
              <img
                src={happyPawLeftUrl}
                alt=""
                draggable={false}
                referrerPolicy="no-referrer"
                className={cn(
                  "pointer-events-none absolute -top-[1px] left-[22%] z-30 w-[19.5%] select-none object-contain drop-shadow-[0_4px_4px_rgba(22,19,40,0.3)] transition-transform duration-150",
                  isTyping &&
                    (turbo
                      ? "animate-[paw-tap-l_0.36s_ease-in-out_infinite]"
                      : "animate-[paw-tap-l_0.96s_ease-in-out_infinite]"),
                )}
              />
              <img
                src={happyPawRightUrl}
                alt=""
                draggable={false}
                referrerPolicy="no-referrer"
                className={cn(
                  "pointer-events-none absolute -top-[1px] left-[54%] z-30 w-[19.5%] select-none object-contain drop-shadow-[0_4px_4px_rgba(22,19,40,0.3)] transition-transform duration-150",
                  isTyping &&
                    (turbo
                      ? "animate-[paw-tap-r_0.36s_ease-in-out_infinite]"
                      : "animate-[paw-tap-r_0.96s_ease-in-out_infinite]"),
                )}
              />
            </div>
          </div>

          {/* Live local clock styled like a tiny retro desk display */}
          <div
            aria-label={clock ? `Local time ${clock.hh}:${clock.mm}` : "Local time"}
            className="relative mb-1.5 flex shrink-0 flex-col items-center rounded-lg border border-[#d6d1e6] bg-[#faf9fd] px-2 py-1 shadow-[0_2.5px_0_#cfc9de,0_8px_14px_-8px_rgba(22,19,40,0.2)]"
          >
            <span
              aria-hidden
              className="absolute -top-1 right-1.5 h-1 w-1.5 rounded-t-sm bg-[#e8a898]"
            />
            <span className="font-mono text-[11px] font-medium leading-none tracking-wider tabular-nums text-ink">
              {clock ? (
                <>
                  {clock.hh}
                  <span className={clock.colonOn ? "opacity-100" : "opacity-25"}>:</span>
                  {clock.mm}
                </>
              ) : (
                "--:--"
              )}
            </span>
            <span aria-hidden className="mt-1 h-[2.5px] w-full rounded-full bg-[#e39b8f]/85" />
          </div>
        </div>
      </button>
    </div>
  );
}
