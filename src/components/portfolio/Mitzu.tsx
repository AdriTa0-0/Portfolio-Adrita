import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import climbUrl from "@/assets/mitzu-climb.png";
import happyUrl from "@/assets/mitzu-happy.webp";
import lookUrl from "@/assets/mitzu-look.webp";
import sitUrl from "@/assets/mitzu-sit.webp";
import sleepUrl from "@/assets/mitzu-sleep.webp";
import slideUrl from "@/assets/mitzu-slide-v2.png";
import walk1Url from "@/assets/mitzu-walk1.webp";
import walk2Url from "@/assets/mitzu-walk2.webp";
import {
  chooseNextPerchAction,
  perchPoint,
  perchSide,
  type Perch,
  type Point,
  type Pose,
  type Side,
} from "@/lib/mitzu";
import { cn } from "@/lib/utils";
import { PlayWithMitzuDialog } from "./PlayWithMitzuDialog";
import { useSound } from "./providers";

const MESSAGES = [
  "psst… keep scrolling, there's more ✦",
  "I helped with the code. (I sat on the keyboard.)",
  "checkmate? 🐾",
  "have you said hi to Adrita yet?",
  "cozy corner ♡",
  "purrr ♡",
];

type MoveMode = "none" | "walk" | "crawl-up" | "slide-down";

type ClawMark = {
  id: number;
  side: Side;
  top: number;
  height: number;
};

const between = (min: number, max: number) => min + Math.random() * (max - min);
const CLAW_VISIBLE_MS = 3200;

type MitzuPhase = "hidden" | "entering" | "active" | "exiting";

const ENTER_RATIO = 0.56;
const EXIT_RATIO = 0.64;

/**
 * Mitzu is a calm corner companion gated strictly to "How I work" (#about) and below:
 * she stays parked completely offscreen on the Hero, walks gently up to wait at the
 * bottom edge once visitors scroll to "How I work", resumes all roaming/climbing/sliding
 * behaviors below that point, and walks smoothly down out of view when scrolling back up.
 */
export function Mitzu() {
  const reduce = useReducedMotion() ?? false;
  const { meow, meowProximity, pop } = useSound();
  const wrap = useRef<HTMLDivElement>(null);
  const perchRef = useRef<Perch>("bottom-left");
  const pos = useRef<Point>({ x: 12, y: 1200 });
  const target = useRef<Point>({ x: 12, y: 1200 });
  const lastProximityMeow = useRef(0);
  const wasNear = useRef(false);
  const directHoverRef = useRef(false);
  const scrollingUntilRef = useRef(0);
  const playOpenRef = useRef(false);
  const raf = useRef(0);
  const timer = useRef(0);
  const bubbleTimer = useRef(0);
  const hidePromptTimer = useRef(0);
  const clawTimer = useRef<number[]>([]);
  const clawSeq = useRef(0);
  const resume = useRef<() => void>(() => {});
  const syncGateRef = useRef<() => void>(() => {});
  const poseRef = useRef<Pose>("sit");
  const moveModeRef = useRef<MoveMode>("none");
  const phaseRef = useRef<MitzuPhase>("hidden");
  const gateOpenRef = useRef(false);

  const [pose, setPoseState] = useState<Pose>("sit");
  const [moveMode, setMoveModeState] = useState<MoveMode>("none");
  const [facingLeft, setFacingLeft] = useState(false);
  const [clawMarks, setClawMarks] = useState<ClawMark[]>([]);
  const [showPrompt, setShowPrompt] = useState(false);
  const [playOpen, setPlayOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [bubbleRight, setBubbleRight] = useState(false);
  const [bubbleBelow, setBubbleBelow] = useState(false);
  const [phase, setPhaseState] = useState<MitzuPhase>("hidden");

  const setPhase = useCallback((next: MitzuPhase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  const isVisible = phase !== "hidden";
  const isInteractive = phase === "active";

  useEffect(() => {
    playOpenRef.current = playOpen;
    if (!playOpen) {
      syncGateRef.current();
    }
  }, [playOpen]);

  const catSize = () => wrap.current?.offsetWidth ?? 64;

  const updateBubbleAnchor = useCallback(() => {
    setBubbleRight(pos.current.x > window.innerWidth / 2);
    setBubbleBelow(pos.current.y < 140);
  }, []);

  const setPose = useCallback(
    (next: Pose) => {
      poseRef.current = next;
      setPoseState(next);
      updateBubbleAnchor();
    },
    [updateBubbleAnchor],
  );

  const setMoveMode = useCallback((next: MoveMode) => {
    moveModeRef.current = next;
    setMoveModeState(next);
  }, []);

  const place = useCallback(() => {
    if (wrap.current) {
      wrap.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
    }
  }, []);

  const say = useCallback((text: string, ms = 3000) => {
    window.clearTimeout(bubbleTimer.current);
    setMessage(text);
    bubbleTimer.current = window.setTimeout(() => setMessage(null), ms);
  }, []);

  const revealPrompt = useCallback((isDirectHover = false) => {
    window.clearTimeout(hidePromptTimer.current);
    if (isDirectHover) directHoverRef.current = true;
    updateBubbleAnchor();
    setShowPrompt(true);
  }, [updateBubbleAnchor]);

  const scheduleHidePrompt = useCallback((delay = 420) => {
    window.clearTimeout(hidePromptTimer.current);
    hidePromptTimer.current = window.setTimeout(() => {
      directHoverRef.current = false;
      setShowPrompt(false);
    }, delay);
  }, []);

  const spawnClawMark = useCallback((side: Side, startY: number, endY: number) => {
    const id = ++clawSeq.current;
    const top = Math.min(startY, endY) + 6;
    const height = Math.max(96, Math.abs(endY - startY) + 18);
    setClawMarks((prev) => [...prev.slice(-2), { id, side, top, height }]);
    const tid = window.setTimeout(() => {
      setClawMarks((prev) => prev.filter((mark) => mark.id !== id));
    }, CLAW_VISIBLE_MS);
    clawTimer.current.push(tid);
  }, []);

  useEffect(() => {
    const compact = () => window.innerWidth < 640;
    const offscreenY = () => window.innerHeight + catSize() + 28;
    const aboutEl = document.getElementById("about");

    // Start parked completely offscreen below the viewport so she never appears on the Hero.
    perchRef.current = "bottom-left";
    const startX = perchPoint("bottom-left", window.innerWidth, window.innerHeight, catSize()).x;
    pos.current = { x: startX, y: offscreenY() };
    place();
    updateBubbleAnchor();

    let introStep = 0;
    let scrollRaf = 0;

    const clearClaws = () => {
      for (const id of clawTimer.current) window.clearTimeout(id);
      clawTimer.current = [];
      setClawMarks([]);
    };

    const schedule = (ms: number) => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(decide, ms);
    };

    const isGateOpen = () => {
      if (playOpenRef.current) return true;
      if (!aboutEl) return window.scrollY > 420;
      const top = aboutEl.getBoundingClientRect().top;
      if (gateOpenRef.current) {
        return window.scrollY > 80 && top <= window.innerHeight * EXIT_RATIO;
      }
      return window.scrollY > 80 && top <= window.innerHeight * ENTER_RATIO;
    };

    const enterFromBottom = () => {
      const curPhase = phaseRef.current;
      if (curPhase === "entering" || curPhase === "active") return;

      cancelAnimationFrame(raf.current);
      window.clearTimeout(timer.current);

      const destPerch: Perch =
        curPhase === "exiting" && perchSide(perchRef.current) === "right"
          ? "bottom-right"
          : "bottom-left";
      const dest = perchPoint(destPerch, window.innerWidth, window.innerHeight, catSize());

      if (curPhase === "hidden") {
        perchRef.current = destPerch;
        pos.current = { x: dest.x, y: offscreenY() };
        place();
      }

      if (reduce) {
        perchRef.current = destPerch;
        pos.current = dest;
        place();
        setMoveMode("none");
        setPose("sit");
        setPhase("active");
        updateBubbleAnchor();
        return;
      }

      target.current = dest;
      setPhase("entering");
      setMoveMode("walk");
      setFacingLeft(dest.x < pos.current.x);
      setPose("walk");

      const speed = compact() ? 120 : 155;
      let last = performance.now();

      const step = (now: number) => {
        if (phaseRef.current !== "entering") return;
        const delta = Math.min((now - last) / 1000, 0.12);
        last = now;
        const dx = target.current.x - pos.current.x;
        const dy = target.current.y - pos.current.y;
        const dist = Math.hypot(dx, dy);
        const move = speed * delta;
        if (dist <= move || dist < 1) {
          perchRef.current = destPerch;
          pos.current = target.current;
          place();
          setMoveMode("none");
          setPose("sit");
          setPhase("active");
          updateBubbleAnchor();
          // Wait gently at the bottom edge of "How I work" before starting her roaming loop.
          schedule(2600);
          return;
        }
        pos.current = {
          x: pos.current.x + (dx / dist) * move,
          y: pos.current.y + (dy / dist) * move,
        };
        place();
        raf.current = requestAnimationFrame(step);
      };

      raf.current = requestAnimationFrame(step);
    };

    const exitDown = () => {
      if (playOpenRef.current) return;
      const curPhase = phaseRef.current;
      if (curPhase === "hidden" || curPhase === "exiting") return;

      cancelAnimationFrame(raf.current);
      window.clearTimeout(timer.current);
      window.clearTimeout(bubbleTimer.current);
      window.clearTimeout(hidePromptTimer.current);
      directHoverRef.current = false;
      wasNear.current = false;
      setShowPrompt(false);
      setMessage(null);
      clearClaws();

      const exitY = offscreenY();
      if (reduce) {
        pos.current = { x: pos.current.x, y: exitY };
        place();
        setMoveMode("none");
        setPose("sit");
        setPhase("hidden");
        return;
      }

      target.current = { x: pos.current.x, y: exitY };
      setPhase("exiting");
      setMoveMode("walk");
      setFacingLeft(false);
      setPose("walk");

      const distance = Math.max(1, exitY - pos.current.y);
      const speed = Math.max(compact() ? 220 : 280, distance * 1.45);
      let last = performance.now();

      const step = (now: number) => {
        if (phaseRef.current !== "exiting") return;
        const delta = Math.min((now - last) / 1000, 0.12);
        last = now;
        const dy = target.current.y - pos.current.y;
        const move = speed * delta;
        if (dy <= move || dy < 1) {
          pos.current = { x: pos.current.x, y: target.current.y };
          place();
          setMoveMode("none");
          setPose("sit");
          setPhase("hidden");
          return;
        }
        pos.current = { x: pos.current.x, y: pos.current.y + move };
        place();
        raf.current = requestAnimationFrame(step);
      };

      raf.current = requestAnimationFrame(step);
    };

    const syncZone = () => {
      const nextOpen = isGateOpen();
      gateOpenRef.current = nextOpen;
      if (nextOpen) {
        enterFromBottom();
      } else {
        exitDown();
      }
    };

    syncGateRef.current = syncZone;

    const moveToPerch = (nextPerch: Perch, mode: Exclude<MoveMode, "none">) => {
      if (phaseRef.current !== "active" || !gateOpenRef.current) return;
      const dest = perchPoint(nextPerch, window.innerWidth, window.innerHeight, catSize());
      const startY = pos.current.y;
      const side = perchSide(nextPerch);
      target.current = dest;
      setMoveMode(mode);
      setFacingLeft(dest.x < pos.current.x);

      if (mode === "slide-down") {
        spawnClawMark(side, startY, dest.y);
      }

      setPose(mode === "slide-down" ? "look" : "walk");

      const speed =
        mode === "walk"
          ? compact()
            ? 105
            : 145
          : mode === "crawl-up"
            ? compact()
              ? 125
              : 165
            : compact()
              ? 280
              : 360;

      let last = performance.now();

      const step = (now: number) => {
        if (phaseRef.current !== "active") return;
        // Only pause when directly hovering Mitzu or when the playroom modal is open;
        // scrolling within the portfolio body never interrupts her walk.
        if (directHoverRef.current || playOpenRef.current) {
          cancelAnimationFrame(raf.current);
          setMoveMode("none");
          setPose("look");
          schedule(3200);
          return;
        }
        const delta = Math.min((now - last) / 1000, 0.12);
        last = now;
        const dx = target.current.x - pos.current.x;
        const dy = target.current.y - pos.current.y;
        const dist = Math.hypot(dx, dy);
        const move = speed * delta;
        if (dist <= move || dist < 1) {
          perchRef.current = nextPerch;
          pos.current = target.current;
          place();
          setMoveMode("none");
          updateBubbleAnchor();
          if (introStep === 1) {
            setPose("look");
            schedule(1300);
            return;
          }
          const settleSleep = Math.random() < 0.25;
          setPose(settleSleep ? "sleep" : "sit");
          schedule(settleSleep ? between(3200, 5200) : between(2000, 3800));
          return;
        }
        pos.current = {
          x: pos.current.x + (dx / dist) * move,
          y: pos.current.y + (dy / dist) * move,
        };
        place();
        raf.current = requestAnimationFrame(step);
      };

      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(step);
    };

    function decide() {
      if (
        phaseRef.current !== "active" ||
        !gateOpenRef.current ||
        document.hidden ||
        poseRef.current === "happy" ||
        directHoverRef.current ||
        playOpenRef.current
      ) {
        return schedule(1000);
      }

      // Opening showcase so visitors quickly see Mitzu crawl up and scratch-slide down.
      if (introStep === 0 && perchRef.current === "bottom-left") {
        introStep = 1;
        return moveToPerch("top-left", "crawl-up");
      }
      if (introStep === 1 && perchRef.current === "top-left") {
        introStep = 2;
        return moveToPerch("bottom-left", "slide-down");
      }

      const { action, target: nextPerch } = chooseNextPerchAction(perchRef.current, Math.random);

      if (action === "walk-across") {
        return moveToPerch(nextPerch, "walk");
      }
      if (action === "crawl-up") {
        return moveToPerch(nextPerch, "crawl-up");
      }
      if (action === "slide-down") {
        return moveToPerch(nextPerch, "slide-down");
      }
      if (action === "sleep") {
        setMoveMode("none");
        setPose("sleep");
        return schedule(between(3400, 5600));
      }

      setMoveMode("none");
      setPose(Math.random() < 0.35 ? "look" : "sit");
      if (Math.random() < 0.14) {
        const text = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
        if (text) say(text);
      }
      schedule(between(2200, 3800));
    }

    const onScroll = () => {
      scrollingUntilRef.current = performance.now() + 360;
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        syncZone();
      });
    };

    const onPointer = (event: PointerEvent) => {
      if (phaseRef.current !== "active" || event.pointerType !== "mouse" || playOpenRef.current)
        return;
      // Ignore passive proximity hits during scrolling so Mitzu keeps walking smoothly.
      if (performance.now() < scrollingUntilRef.current) return;
      const half = (wrap.current ? catSize() : 64) / 2;
      const cx = pos.current.x + half;
      const cy = pos.current.y + half;
      const dist = Math.hypot(event.clientX - cx, event.clientY - cy);
      const near = dist < 110;

      if (near) {
        revealPrompt(false);
        if (!wasNear.current) {
          const now = performance.now();
          if (now - lastProximityMeow.current > 4000) {
            lastProximityMeow.current = now;
            meowProximity();
            say("meow! ♡", 2200);
          }
          if (poseRef.current !== "happy" && moveModeRef.current === "none") {
            setPose("look");
          }
        }
      } else if (wasNear.current && !directHoverRef.current) {
        scheduleHidePrompt(460);
      }
      wasNear.current = near;
    };

    const onResize = () => {
      const dest = perchPoint(perchRef.current, window.innerWidth, window.innerHeight, catSize());
      if (phaseRef.current === "hidden") {
        pos.current = { x: dest.x, y: offscreenY() };
        place();
      } else if (phaseRef.current === "exiting") {
        target.current = { x: pos.current.x, y: offscreenY() };
      } else if (phaseRef.current === "entering") {
        target.current = dest;
      } else if (moveModeRef.current === "none") {
        pos.current = dest;
        place();
      } else {
        target.current = dest;
      }
      updateBubbleAnchor();
      syncZone();
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!reduce) {
      resume.current = () => schedule(between(2200, 3800));
      window.addEventListener("pointermove", onPointer, { passive: true });
    }
    syncZone();

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.clearTimeout(timer.current);
      window.clearTimeout(bubbleTimer.current);
      window.clearTimeout(hidePromptTimer.current);
      clearClaws();
      cancelAnimationFrame(raf.current);
      cancelAnimationFrame(scrollRaf);
    };
  }, [
    meowProximity,
    place,
    reduce,
    revealPrompt,
    say,
    scheduleHidePrompt,
    setMoveMode,
    setPhase,
    setPose,
    spawnClawMark,
    updateBubbleAnchor,
  ]);

  const react = () => {
    if (phaseRef.current !== "active") return;
    cancelAnimationFrame(raf.current);
    window.clearTimeout(timer.current);
    setMoveMode("none");
    meow();
    setPose("happy");
    revealPrompt(true);
    const text = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
    say(text ?? "meow!", 2600);
    timer.current = window.setTimeout(() => {
      if (phaseRef.current !== "active") return;
      setPose("sit");
      resume.current();
    }, 1500);
  };

  const openPlayroom = () => {
    pop();
    meow();
    window.clearTimeout(hidePromptTimer.current);
    setShowPrompt(false);
    directHoverRef.current = false;
    setPlayOpen(true);
  };

  const bubbleVisible = showPrompt || Boolean(message);
  const frame =
    "absolute inset-0 size-full object-contain object-bottom transition-opacity duration-150";

  const isClimbing = moveMode === "crawl-up";
  const isSliding = moveMode === "slide-down";

  const orientClass = isClimbing
    ? "motion-safe:animate-[cat-climb_0.48s_ease-in-out_infinite]"
    : isSliding
      ? "motion-safe:animate-[cat-slide_0.16s_ease-in-out_infinite]"
      : cn(
          facingLeft && pose === "walk" && "-scale-x-100",
          pose === "walk" && "motion-safe:animate-[cat-bob_0.34s_ease-in-out_infinite]",
          pose === "happy" && "motion-safe:animate-[cat-hop_0.55s_ease-out_2]",
          pose === "sleep" && "breathe",
        );

  const isOnRightEdge = perchSide(perchRef.current) === "right" || bubbleRight;

  return (
    <>
      {/* Fading twin-paw claw scratch trails aligned directly inside Mitzu's raised paws with light paper-tear curl */}
      {isInteractive &&
        clawMarks.map((mark) => (
        <svg
          key={mark.id}
          aria-hidden
          viewBox="0 0 64 260"
          preserveAspectRatio="none"
          style={{
            top: `${mark.top}px`,
            height: `${mark.height}px`,
          }}
          className={cn(
            "pointer-events-none fixed z-20 w-12 animate-[claw-scratch_3.2s_ease-out_forwards] sm:w-16",
            mark.side === "left" ? "left-3" : "right-3",
          )}
        >
          {/* Subtle torn paper slivers curling slightly open along left & right paw drags */}
          <path
            d="M21 0 L20.5 22 L22.2 46 L20.2 78 L22.5 112 L20.6 150 L22.2 192 L20.8 232 L22 254 L27.5 252 L28.2 214 L26.5 170 L28.4 130 L26.8 92 L28 54 L26.6 24 L27 0 Z"
            fill="var(--background)"
            fillOpacity="0.92"
            stroke="var(--ink)"
            strokeOpacity="0.16"
            strokeWidth="0.6"
          />
          <path
            d="M36 0 L35.4 28 L37.2 62 L35.2 98 L37.4 138 L35.6 176 L37.2 214 L35.8 248 L37 254 L42.4 252 L43.2 208 L41.5 166 L43.4 126 L41.6 86 L43 48 L41.8 18 L42 0 Z"
            fill="var(--background)"
            fillOpacity="0.92"
            stroke="var(--ink)"
            strokeOpacity="0.16"
            strokeWidth="0.6"
          />

          {/* Tiny jagged torn-edge curls peeking off the outer scratch margins */}
          <path
            d="M20.4 42 L17.6 50 L20.6 58 M20.6 122 L17.4 131 L20.8 140 M21 200 L18.2 209 L21.1 217"
            fill="var(--card)"
            stroke="var(--plum)"
            strokeOpacity="0.32"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <path
            d="M42.8 54 L45.6 62 L42.5 70 M43.1 136 L46 144 L42.8 152 M42.6 212 L45.4 220 L42.5 228"
            fill="var(--card)"
            stroke="var(--plum)"
            strokeOpacity="0.32"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />

          {/* Left paw triple scratch (aligned to paw X = 21.5..26.8 inside 64-wide viewBox) */}
          <path
            d="M21.5 2 Q20.8 84, 21.8 168 T21.4 250"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.46"
          />
          <path
            d="M24.2 0 Q23.6 88, 24.5 174 T24 255"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.62"
          />
          <path
            d="M26.8 3 Q26.2 82, 27.1 164 T26.6 246"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeOpacity="0.4"
          />

          {/* Right paw triple scratch (aligned to paw X = 36.2..41.5 inside 64-wide viewBox) */}
          <path
            d="M36.2 3 Q35.6 82, 36.5 164 T36.1 246"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeOpacity="0.4"
          />
          <path
            d="M38.8 0 Q38.2 88, 39.1 174 T38.7 255"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.62"
          />
          <path
            d="M41.5 2 Q40.9 84, 41.8 168 T41.3 250"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.46"
          />
        </svg>
      ))}

      <div
        ref={wrap}
        onPointerEnter={() => {
          if (phaseRef.current === "active") revealPrompt(true);
        }}
        onPointerLeave={() => scheduleHidePrompt(420)}
        aria-hidden={!isVisible}
        className={cn(
          "pointer-events-none fixed left-0 top-0 z-30 w-12 transition-opacity duration-200 will-change-transform sm:w-16",
          isVisible ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        {/* Interactive speech bubble with "Play with Mitzu" button on proximity/hover */}
        <div
          role="status"
          className={cn(
            "absolute w-max max-w-[13.5rem] rounded-2xl border border-border bg-card px-3 py-2 text-sm text-ink shadow-soft transition-all duration-200",
            bubbleBelow ? "top-full mt-2" : "bottom-full mb-2",
            bubbleRight ? "right-0" : "left-0",
            isInteractive && bubbleVisible
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-1 opacity-0",
          )}
        >
          {message ? <p className="text-xs leading-snug text-foreground/85">{message}</p> : null}
          {showPrompt ? (
            <button
              type="button"
              onClick={openPlayroom}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90",
                message && "mt-2",
              )}
            >
              Play with Mitzu
            </button>
          ) : null}
        </div>

        <button
          type="button"
          tabIndex={isInteractive ? 0 : -1}
          onClick={react}
          onFocus={() => {
            if (phaseRef.current === "active") revealPrompt(true);
          }}
          onBlur={() => scheduleHidePrompt(300)}
          aria-label="Mitzu the cat. Press to pet her, or hover to play."
          data-pose={isClimbing ? "climb" : isSliding ? "slide" : pose}
          className={cn(
            "relative block aspect-square w-full rounded-xl",
            isInteractive ? "pointer-events-auto cursor-pointer" : "pointer-events-none",
          )}
        >
          <span className={cn("absolute inset-0 block transition-transform duration-200", orientClass)}>
            <img
              src={sitUrl}
              alt=""
              width={240}
              height={240}
              className={cn(frame, !isClimbing && !isSliding && pose === "sit" ? "opacity-100" : "opacity-0")}
            />
            <img
              src={lookUrl}
              alt=""
              width={240}
              height={240}
              loading="lazy"
              className={cn(frame, !isClimbing && !isSliding && pose === "look" ? "opacity-100" : "opacity-0")}
            />
            <img
              src={sleepUrl}
              alt=""
              width={240}
              height={240}
              loading="lazy"
              className={cn(frame, !isClimbing && !isSliding && pose === "sleep" ? "opacity-100" : "opacity-0")}
            />
            <img
              src={happyUrl}
              alt=""
              width={240}
              height={240}
              loading="lazy"
              className={cn(frame, !isClimbing && !isSliding && pose === "happy" ? "opacity-100" : "opacity-0")}
            />
            <img
              src={climbUrl}
              alt=""
              width={320}
              height={320}
              loading="lazy"
              className={cn(frame, isClimbing ? "opacity-100" : "opacity-0")}
            />
            <img
              src={slideUrl}
              alt=""
              width={320}
              height={320}
              loading="lazy"
              className={cn(frame, isSliding ? "opacity-100" : "opacity-0")}
            />
            <span
              className={cn("absolute inset-0", !isClimbing && !isSliding && pose === "walk" ? "opacity-100" : "opacity-0")}
            >
              <img
                src={walk1Url}
                alt=""
                width={240}
                height={240}
                loading="lazy"
                className="absolute inset-0 size-full animate-[cat-step-a_0.34s_steps(1)_infinite] object-contain object-bottom"
              />
              <img
                src={walk2Url}
                alt=""
                width={240}
                height={240}
                loading="lazy"
                className="absolute inset-0 size-full animate-[cat-step-b_0.34s_steps(1)_infinite] object-contain object-bottom"
              />
            </span>
          </span>
          {pose === "sleep" && !isClimbing && !isSliding ? (
            <span
              aria-hidden
              className="absolute -top-1 right-0 font-display text-xs italic text-plum motion-safe:animate-[zzz_2.4s_ease-out_infinite]"
            >
              z
            </span>
          ) : null}
          {isSliding ? (
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-1/3 -translate-y-1/2 whitespace-nowrap font-display text-base font-semibold italic tracking-tight text-primary drop-shadow-xs motion-safe:animate-[meow-float_1.2s_ease-in-out_infinite]",
                isOnRightEdge ? "right-full mr-1.5" : "left-full ml-1.5",
              )}
            >
              MEOww
            </span>
          ) : null}
        </button>
      </div>

      <PlayWithMitzuDialog open={playOpen} onOpenChange={setPlayOpen} />
    </>
  );
}
