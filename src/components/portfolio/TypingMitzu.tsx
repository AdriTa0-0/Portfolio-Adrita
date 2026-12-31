import { useReducedMotion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import natFaceUrl from "@/assets/mitzu-nat-face.png";
import natPawLeftUrl from "@/assets/mitzu-nat-paw-l.png";
import natPawRightUrl from "@/assets/mitzu-nat-paw-r.png";
import {
  computePupilVector,
  getLampComplaint,
  LAMP_PULL_THRESHOLD_PX,
  lerpValue,
} from "@/lib/radial-nav";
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

// Exact natural eye socket centers in the 448x498 cropped Mitzu sprite.
const LEFT_EYE = { cx: 123.75, cy: 160.25, rx: 23.5, ry: 18.5 };
const RIGHT_EYE = { cx: 224.0, cy: 160.25, rx: 23.5, ry: 18.5 };

/** Cute miniature desk table lamp with a draggable/clickable beaded pull-cord string. */
function PullCordDeskLamp({
  lampOn,
  cordStretch,
  tugging,
  onCordPointerDown,
  onCordPointerMove,
  onCordPointerUp,
  onCordKeyActivate,
}: {
  lampOn: boolean;
  cordStretch: number;
  tugging: boolean;
  onCordPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onCordPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onCordPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onCordKeyActivate: () => void;
}) {
  const cordLen = 28 + cordStretch + (tugging ? 9 : 0);

  return (
    <div className="relative mb-0.5 flex shrink-0 flex-col items-center">
      {/* Soft warm light glow halo when lamp is on */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute -top-2 left-1/2 -z-10 size-16 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,222,138,0.65)_0%,rgba(255,232,175,0.22)_50%,transparent_76%)] transition-opacity duration-200",
          lampOn ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Lamp SVG fixture */}
      <svg viewBox="0 0 60 66" className="h-[62px] w-[56px] overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="lampShadeOn" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fffdf7" />
            <stop offset="68%" stopColor="#f8edd8" />
            <stop offset="100%" stopColor="#f0d9ad" />
          </linearGradient>
          <linearGradient id="lampShadeOff" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e3deec" />
            <stop offset="100%" stopColor="#b8b0cc" />
          </linearGradient>
          <linearGradient id="lampBeam" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,223,132,0.48)" />
            <stop offset="100%" stopColor="rgba(255,223,132,0)" />
          </linearGradient>
        </defs>

        {/* Soft downward amber light cone */}
        <polygon
          points="10,27 42,27 54,58 -2,58"
          fill="url(#lampBeam)"
          className={cn("transition-opacity duration-200", lampOn ? "opacity-100" : "opacity-0")}
        />

        {/* Slim plum stand & weighted round base */}
        <rect x="24" y="26" width="4" height="31" rx="2" fill="#5e5480" />
        <ellipse cx="26" cy="58" rx="14" ry="4.2" fill="#463e63" />
        <ellipse cx="26" cy="56.5" rx="12" ry="3.2" fill="#6b618f" />

        {/* Little warm glowing bulb */}
        <circle
          cx="26"
          cy="28"
          r="5"
          fill={lampOn ? "#fff5c2" : "#9d96b3"}
          className="transition-colors duration-200"
        />

        {/* Bell lampshade */}
        <path
          d="M14 13 C14 7 38 7 38 13 L45 27 H7 Z"
          fill={lampOn ? "url(#lampShadeOn)" : "url(#lampShadeOff)"}
          stroke={lampOn ? "#d9c297" : "#8b82a5"}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Little finial knob on top */}
        <circle cx="26" cy="7.5" r="2.2" fill="#6b618f" />

        {/* Pull cord hanging cleanly from right inner rim */}
        <line
          x1="36"
          y1="27"
          x2="36"
          y2={27 + cordLen}
          stroke="#6b618f"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="transition-all duration-150"
        />
        {/* Tiny pull bead handle */}
        <circle
          cx="36"
          cy={27 + cordLen}
          r="3.6"
          fill={lampOn ? "#e6a86a" : "#8f86ad"}
          stroke="#4b4368"
          strokeWidth="1"
          className="transition-all duration-150"
        />
      </svg>

      {/* Interactive pull-cord hit target (drag down OR click / Enter) */}
      <button
        type="button"
        onPointerDown={onCordPointerDown}
        onPointerMove={onCordPointerMove}
        onPointerUp={onCordPointerUp}
        onPointerCancel={onCordPointerUp}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onCordKeyActivate();
          }
        }}
        aria-label="Pull desk lamp cord to turn off the light"
        title="Pull me!"
        className="group/cord absolute -bottom-3 right-0 z-40 h-14 w-9 cursor-grab rounded-full focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
      >
        <span className="sr-only">Pull desk lamp cord</span>
      </button>
    </div>
  );
}

/**
 * Compact, centered Hero desk scene featuring calm, natural Mitzu (no blush,
 * smaller dark brown-and-black kitten eyes, crisp white whiskers). Her real
 * fluffy front paws rest ON TOP of a 180°-rotated cat-facing keyboard, beside
 * an interactive pull-cord desk lamp that briefly blacks out the screen before
 * Mitzu turns it right back on with a rotating funny line.
 */
export function TypingMitzu() {
  const reduce = useReducedMotion() ?? false;
  const { meow, pop } = useSound();

  const stageRef = useRef<HTMLDivElement>(null);
  const leftIrisRef = useRef<SVGGElement>(null);
  const rightIrisRef = useRef<SVGGElement>(null);
  const leftPupilRef = useRef<SVGCircleElement>(null);
  const rightPupilRef = useRef<SVGCircleElement>(null);

  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(true);
  const [cursorNear, setCursorNear] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [activeKey, setActiveKey] = useState<{ row: number; col: number } | null>(null);
  const [popups, setPopups] = useState<KeyPopup[]>([]);

  // Interactive pull-cord table lamp state
  const [lampOn, setLampOn] = useState(true);
  const [cordStretch, setCordStretch] = useState(0);
  const [tugging, setTugging] = useState(false);
  const [complaint, setComplaint] = useState<string | null>(null);

  const dragStartYRef = useRef<number | null>(null);
  const draggedEnoughRef = useRef(false);
  const relightTimerRef = useRef(0);
  const tugTimerRef = useRef(0);
  const complaintTimerRef = useRef(0);
  const complaintIdxRef = useRef(0);

  const targetRef = useRef({ x: 0, y: 1.5 });
  const currentRef = useRef({ x: 0, y: 1.5 });
  const nearRef = useRef(false);
  const inViewRef = useRef(true);
  const seqRef = useRef(0);
  const letterIdxRef = useRef(0);
  const turboTimerRef = useRef(0);
  const popupTimersRef = useRef<number[]>([]);

  const isTyping = !reduce && !cursorNear && lampOn && inView;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        inViewRef.current = visible;
        setInView(visible);
      },
      { rootMargin: "80px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const triggerLampBlackout = useCallback(() => {
    if (!lampOn) return;
    pop();
    setLampOn(false);
    setActiveKey(null);
    setComplaint(null);
    window.clearTimeout(relightTimerRef.current);
    window.clearTimeout(tugTimerRef.current);
    window.clearTimeout(complaintTimerRef.current);

    // Mitzu reaches over and snaps the lamp right back ON!
    relightTimerRef.current = window.setTimeout(() => {
      setTugging(true);
      setLampOn(true);
      meow();
      const line = getLampComplaint(complaintIdxRef.current);
      complaintIdxRef.current += 1;
      setComplaint(line);

      tugTimerRef.current = window.setTimeout(() => setTugging(false), 260);
      complaintTimerRef.current = window.setTimeout(() => setComplaint(null), 3200);
    }, 1050);
  }, [lampOn, meow, pop]);

  const handleCordPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartYRef.current = event.clientY;
    draggedEnoughRef.current = false;
  };

  const handleCordPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (dragStartYRef.current === null) return;
    const dy = Math.max(0, Math.min(26, event.clientY - dragStartYRef.current));
    setCordStretch(dy);
    if (dy >= LAMP_PULL_THRESHOLD_PX) {
      draggedEnoughRef.current = true;
    }
  };

  const handleCordPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const wasDragging = dragStartYRef.current !== null;
    dragStartYRef.current = null;
    setCordStretch(0);
    if (wasDragging) {
      // Trigger on either a real downward pull OR a quick click/tap!
      triggerLampBlackout();
    }
  };

  // Continuous 60fps smooth eye tracking with subtle real-cat travel (no bulging sclera).
  useEffect(() => {
    const applyEyePose = (x: number, y: number) => {
      const irisT = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      const pupilT = `translate3d(${(x * 0.45).toFixed(2)}px, ${(y * 0.45).toFixed(2)}px, 0)`;
      if (leftIrisRef.current) leftIrisRef.current.style.transform = irisT;
      if (rightIrisRef.current) rightIrisRef.current.style.transform = irisT;
      if (leftPupilRef.current) leftPupilRef.current.style.transform = pupilT;
      if (rightPupilRef.current) rightPupilRef.current.style.transform = pupilT;
    };

    applyEyePose(currentRef.current.x, currentRef.current.y);

    if (reduce) {
      applyEyePose(0, 1.2);
      return;
    }

    let rafId = 0;
    let rectDirty = true;
    let cachedCenter = { cx: 0, cy: 0 };

    const updateCenter = () => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      cachedCenter = {
        cx: rect.left + rect.width * 0.44,
        cy: rect.top + rect.height * 0.34,
      };
      rectDirty = false;
    };

    const tick = () => {
      if (!inViewRef.current || document.hidden) {
        rafId = 0;
        return;
      }
      const cur = currentRef.current;
      const tgt = targetRef.current;
      cur.x = lerpValue(cur.x, tgt.x, 0.13);
      cur.y = lerpValue(cur.y, tgt.y, 0.13);
      if (Math.abs(cur.x - tgt.x) < 0.01 && Math.abs(cur.y - tgt.y) < 0.01) {
        cur.x = tgt.x;
        cur.y = tgt.y;
        applyEyePose(cur.x, cur.y);
        rafId = 0;
        return;
      }
      applyEyePose(cur.x, cur.y);
      rafId = window.requestAnimationFrame(tick);
    };

    const wakeLoop = () => {
      if (rafId || !inViewRef.current || document.hidden) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const markRectDirty = () => {
      rectDirty = true;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!inViewRef.current || event.pointerType !== "mouse") return;
      if (rectDirty) updateCenter();
      // Smaller real-cat travel limits keep dark brown irises grounded & calm inside lids
      const next = computePupilVector(
        event.clientX - cachedCenter.cx,
        event.clientY - cachedCenter.cy,
        230,
        3.1,
        2.0,
      );
      targetRef.current = { x: next.x, y: next.y };
      wakeLoop();
      if (nearRef.current !== next.isNear) {
        nearRef.current = next.isNear;
        setCursorNear(next.isNear);
        if (next.isNear) setActiveKey(null);
      }
    };

    const onWindowLeave = () => {
      targetRef.current = { x: 0, y: 1.45 };
      wakeLoop();
      if (nearRef.current) {
        nearRef.current = false;
        setCursorNear(false);
      }
    };

    const onVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && inViewRef.current) {
        wakeLoop();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", markRectDirty, { passive: true });
    window.addEventListener("resize", markRectDirty);
    document.addEventListener("mouseleave", onWindowLeave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", markRectDirty);
      window.removeEventListener("resize", markRectDirty);
      document.removeEventListener("mouseleave", onWindowLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce]);

  // Typing loop pauses automatically when cursor is near, offscreen, or while the lamp is off.
  useEffect(() => {
    if (!isTyping) return;
    const intervalMs = turbo ? 230 : 540;
    const id = window.setInterval(() => {
      if (document.hidden) return;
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
      window.clearTimeout(relightTimerRef.current);
      window.clearTimeout(tugTimerRef.current);
      window.clearTimeout(complaintTimerRef.current);
      for (const tid of popupTimersRef.current) window.clearTimeout(tid);
      popupTimersRef.current = [];
    };
  }, []);

  const triggerPetOrBurst = () => {
    if (!lampOn) return;
    pop();
    meow();
    setTurbo(true);
    window.clearTimeout(turboTimerRef.current);
    turboTimerRef.current = window.setTimeout(() => setTurbo(false), 2000);
  };

  const statusText = complaint ?? (cursorNear ? "meow? ♡" : turbo ? "tap tap!" : "typing…");
  const showBubble = Boolean(complaint) || cursorNear;

  return (
    <div
      ref={stageRef}
      className="fade-up relative mx-auto mt-6 w-full max-w-[344px] [animation-delay:0.26s]"
    >
      {/* Full-page dim blackout overlay when visitor pulls the lamp cord */}
      {mounted
        ? createPortal(
            <div
              aria-hidden
              className={cn(
                "pointer-events-none fixed inset-0 z-50 bg-[#0d0a18]/88 transition-opacity duration-200",
                lampOn ? "opacity-0" : "opacity-100",
              )}
            />,
            document.body,
          )
        : null}

      <div className="group relative flex w-full flex-col items-center rounded-2xl px-2 pb-2 pt-1">
        {/* Clickable calm natural Mitzu (rock-still head & body) */}
        <button
          type="button"
          onClick={triggerPetOrBurst}
          aria-label="Mitzu typing at her desk. Move cursor near to get her attention, or click her."
          className="relative z-20 -mb-[30px] aspect-[448/498] w-[162px] cursor-pointer focus-visible:outline-2 focus-visible:outline-ring sm:w-[174px]"
        >
          <svg
            viewBox="0 0 448 498"
            aria-hidden
            className="pointer-events-none absolute inset-0 size-full"
          >
            <defs>
              {/* Soft warm shaded sclera — never stark glaring white */}
              <radialGradient id="natSclera" cx="50%" cy="62%" r="58%">
                <stop offset="0%" stopColor="#efe8e0" />
                <stop offset="72%" stopColor="#d2c6bb" />
                <stop offset="100%" stopColor="#9c8d81" />
              </radialGradient>
              {/* Rich natural espresso brown-to-dark-black kitten iris */}
              <radialGradient id="natIris" cx="44%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#7a5337" />
                <stop offset="48%" stopColor="#4f331f" />
                <stop offset="86%" stopColor="#26160c" />
                <stop offset="100%" stopColor="#140b06" />
              </radialGradient>
              <clipPath id="natLeftEyeClip">
                <ellipse cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} rx={LEFT_EYE.rx} ry={LEFT_EYE.ry} />
              </clipPath>
              <clipPath id="natRightEyeClip">
                <ellipse cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} rx={RIGHT_EYE.rx} ry={RIGHT_EYE.ry} />
              </clipPath>
            </defs>

            {/* Left eye socket + natural brown/black iris + parallax pupil */}
            <ellipse
              cx={LEFT_EYE.cx}
              cy={LEFT_EYE.cy}
              rx={LEFT_EYE.rx}
              ry={LEFT_EYE.ry}
              fill="url(#natSclera)"
            />
            <g clipPath="url(#natLeftEyeClip)">
              <g ref={leftIrisRef}>
                <circle cx={LEFT_EYE.cx} cy={LEFT_EYE.cy} r={17.2} fill="url(#natIris)" />
                <circle
                  ref={leftPupilRef}
                  cx={LEFT_EYE.cx}
                  cy={LEFT_EYE.cy + 0.4}
                  r={10.2}
                  fill="#0c0806"
                />
                <circle cx={LEFT_EYE.cx - 4.4} cy={LEFT_EYE.cy - 4.6} r={3.4} fill="#fffdf8" />
                <circle cx={LEFT_EYE.cx + 4.8} cy={LEFT_EYE.cy + 4.2} r={1.25} fill="#e8dfd6" />
              </g>
            </g>

            {/* Right eye socket + natural brown/black iris + parallax pupil */}
            <ellipse
              cx={RIGHT_EYE.cx}
              cy={RIGHT_EYE.cy}
              rx={RIGHT_EYE.rx}
              ry={RIGHT_EYE.ry}
              fill="url(#natSclera)"
            />
            <g clipPath="url(#natRightEyeClip)">
              <g ref={rightIrisRef}>
                <circle cx={RIGHT_EYE.cx} cy={RIGHT_EYE.cy} r={17.2} fill="url(#natIris)" />
                <circle
                  ref={rightPupilRef}
                  cx={RIGHT_EYE.cx}
                  cy={RIGHT_EYE.cy + 0.4}
                  r={10.2}
                  fill="#0c0806"
                />
                <circle cx={RIGHT_EYE.cx - 4.4} cy={RIGHT_EYE.cy - 4.6} r={3.4} fill="#fffdf8" />
                <circle cx={RIGHT_EYE.cx + 4.8} cy={RIGHT_EYE.cy + 4.2} r={1.25} fill="#e8dfd6" />
              </g>
            </g>
          </svg>

          {/* Real blush-free face, dark lashes, crisp white whiskers, bowtie, daisy, tail & lower body */}
          <img
            src={natFaceUrl}
            alt=""
            width={448}
            height={498}
            draggable={false}
            referrerPolicy="no-referrer"
            className="pointer-events-none relative z-10 size-full select-none object-contain object-bottom"
          />

          {/* Speech bubble for cursor attention OR funny lamp complaint */}
          <span
            role="status"
            aria-live="polite"
            className={cn(
              "pointer-events-none absolute left-[78%] top-3 z-30 w-max max-w-[168px] -translate-x-1/4 rounded-xl border bg-card/98 px-2.5 py-1 text-center font-mono text-[10px] leading-snug shadow-sm transition-all duration-200 sm:left-[88%] sm:translate-x-0",
              complaint
                ? "border-primary/35 font-medium text-ink opacity-100"
                : "border-border text-plum",
              showBubble
                ? "translate-y-0 opacity-100"
                : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100",
            )}
          >
            {statusText}
          </span>
        </button>

        {/* Desk row: mouse pad (left) + 180° cat-facing keyboard (center) + pull-cord lamp (right) */}
        <div className="relative z-30 flex w-full items-end justify-center gap-2 sm:gap-2.5">
          {/* Simple rounded mouse on a soft pastel pad */}
          <div aria-hidden className="relative mb-2 flex shrink-0 flex-col items-center">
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

            {/* Keyboard chassis tilted away toward Mitzu (spacebar row at top nearest her!) */}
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
                src={natPawLeftUrl}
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
                src={natPawRightUrl}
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

          {/* Cute interactive table lamp with long pull-cord string replacing the desk clock */}
          <PullCordDeskLamp
            lampOn={lampOn}
            cordStretch={cordStretch}
            tugging={tugging}
            onCordPointerDown={handleCordPointerDown}
            onCordPointerMove={handleCordPointerMove}
            onCordPointerUp={handleCordPointerUp}
            onCordKeyActivate={triggerLampBlackout}
          />
        </div>
      </div>
    </div>
  );
}
