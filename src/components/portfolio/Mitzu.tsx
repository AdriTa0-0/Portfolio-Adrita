import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import happyUrl from "@/assets/mitzu-happy.webp";
import lookUrl from "@/assets/mitzu-look.webp";
import sitUrl from "@/assets/mitzu-sit.webp";
import sleepUrl from "@/assets/mitzu-sleep.webp";
import walk1Url from "@/assets/mitzu-walk1.webp";
import walk2Url from "@/assets/mitzu-walk2.webp";
import { clampX, isBlocked, nextIdlePose, pickTargetX, type Pose, type Range } from "@/lib/mitzu";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";

const MESSAGES = [
  "psst… keep scrolling, there's more ✦",
  "I helped with the code. (I sat on the keyboard.)",
  "checkmate? 🐾",
  "have you said hi to Adrita yet?",
  "is it nap time yet…",
  "purrr ♡",
];
const CONTROLS = "a, button, input, textarea, select, [role='button']";
const between = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Mitzu lives along the bottom edge of the screen on every section. She is an
 * animated character with separate walk, sit, look, sleep and happy poses.
 * Only the cat herself catches clicks, and she walks away from any link,
 * button or field she would otherwise cover (rules in src/lib/mitzu.ts).
 */
export function Mitzu() {
  const reduce = useReducedMotion() ?? false;
  const { meow } = useSound();
  const wrap = useRef<HTMLDivElement>(null);
  const x = useRef(24);
  const target = useRef(24);
  const pointerX = useRef<number | null>(null);
  const raf = useRef(0);
  const timer = useRef(0);
  const bubbleTimer = useRef(0);
  const resume = useRef<() => void>(() => {});
  const poseRef = useRef<Pose>("sit");
  const [pose, setPoseState] = useState<Pose>("sit");
  const [facingLeft, setFacingLeft] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [bubbleRight, setBubbleRight] = useState(false);

  const setPose = useCallback((next: Pose) => {
    poseRef.current = next;
    setPoseState(next);
    setBubbleRight(x.current > window.innerWidth / 2);
  }, []);

  const catWidth = () => wrap.current?.offsetWidth ?? 96;

  const place = useCallback(() => {
    if (wrap.current) wrap.current.style.transform = `translate3d(${x.current}px, 0, 0)`;
  }, []);

  /** Horizontal spans of links, buttons and fields that sit where Mitzu walks. */
  const blockedRanges = useCallback((): Range[] => {
    const floorTop = window.innerHeight - catWidth() - 24;
    const ranges: Range[] = [];
    for (const el of document.querySelectorAll<HTMLElement>(CONTROLS)) {
      if (wrap.current?.contains(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.bottom < floorTop || rect.top > window.innerHeight) continue;
      ranges.push({ left: rect.left, right: rect.right });
    }
    return ranges;
  }, []);

  const say = useCallback((text: string, ms = 3600) => {
    window.clearTimeout(bubbleTimer.current);
    setMessage(text);
    bubbleTimer.current = window.setTimeout(() => setMessage(null), ms);
  }, []);

  useEffect(() => {
    const compact = () => window.innerWidth < 640;
    let scrollTimer = 0;

    const schedule = (ms: number) => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(decide, ms);
    };

    const walkTo = (destination: number) => {
      target.current = destination;
      setFacingLeft(destination < x.current);
      setPose("walk");
      let last = performance.now();
      const step = (now: number) => {
        const delta = Math.min((now - last) / 1000, 0.05);
        last = now;
        const distance = target.current - x.current;
        const move = (compact() ? 45 : 70) * delta;
        if (Math.abs(distance) <= move) {
          x.current = target.current;
          place();
          setPose("sit");
          schedule(between(1500, 3500));
          return;
        }
        x.current += Math.sign(distance) * move;
        place();
        raf.current = requestAnimationFrame(step);
      };
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(step);
    };

    function decide() {
      if (document.hidden || poseRef.current === "happy") return schedule(2000);
      const blocked = blockedRanges();
      const standingOnControl = isBlocked(x.current, catWidth(), blocked);
      const next = standingOnControl ? "walk" : nextIdlePose(Math.random, compact());
      if (next === "walk") {
        const followCursor = !compact() && pointerX.current !== null && Math.random() < 0.35;
        const destination = pickTargetX({
          viewportWidth: window.innerWidth,
          catWidth: catWidth(),
          blocked,
          random: Math.random,
          ...(followCursor && pointerX.current !== null ? { preferred: pointerX.current - catWidth() / 2 } : {}),
        });
        if (destination === null || Math.abs(destination - x.current) < 24) {
          setPose("sit");
          return schedule(between(2500, 5000));
        }
        return walkTo(destination);
      }
      setPose(next);
      if (next !== "sleep" && Math.random() < 0.18) {
        const text = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
        if (text) say(text);
      }
      schedule(next === "sleep" ? between(7000, 12000) : between(2800, 5500));
    }

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "mouse") pointerX.current = event.clientX;
    };
    const onResize = () => {
      x.current = reduce
        ? window.innerWidth - catWidth() - 16
        : clampX(x.current, window.innerWidth, catWidth());
      place();
    };
    // After the page moves, step aside if a control scrolled underneath her.
    const onScroll = () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        if (reduce) return stepAside();
        if (poseRef.current === "walk" || poseRef.current === "happy") return;
        if (isBlocked(x.current, catWidth(), blockedRanges())) decide();
      }, 220);
    };

    /** Jump (no walk) to a free spot; used on arrival and when motion is reduced. */
    const stepAside = () => {
      const blocked = blockedRanges();
      if (!isBlocked(x.current, catWidth(), blocked)) return;
      const free = pickTargetX({ viewportWidth: window.innerWidth, catWidth: catWidth(), blocked, random: Math.random });
      if (free === null) return;
      x.current = free;
      place();
      setBubbleRight(free > window.innerWidth / 2);
    };

    onResize();
    stepAside();
    window.addEventListener("resize", onResize);
    if (reduce) window.addEventListener("scroll", onScroll, { passive: true });
    if (!reduce) {
      resume.current = () => schedule(between(1200, 2200));
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      schedule(2600);
    }
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer.current);
      window.clearTimeout(scrollTimer);
      window.clearTimeout(bubbleTimer.current);
      cancelAnimationFrame(raf.current);
    };
  }, [blockedRanges, place, reduce, say, setPose]);

  const react = () => {
    cancelAnimationFrame(raf.current);
    window.clearTimeout(timer.current);
    meow();
    setPose("happy");
    const text = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
    say(text ?? "meow!", 2400);
    timer.current = window.setTimeout(() => {
      setPose("sit");
      resume.current();
    }, 1500);
  };

  const bubble = message ?? (hovered ? "meow!" : null);
  const frame = "absolute inset-0 size-full object-contain object-bottom transition-opacity duration-150";

  return (
    <div ref={wrap} className="pointer-events-none fixed bottom-1 left-0 z-30 w-16 will-change-transform sm:w-24">
      <div
        role="status"
        className={cn(
          "absolute bottom-full mb-1 w-max max-w-[13rem] rounded-2xl border border-border bg-card px-3 py-1.5 text-sm text-ink shadow-soft transition-all duration-200",
          bubbleRight ? "right-0 rounded-br-sm" : "left-0 rounded-bl-sm",
          bubble ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
        )}
      >
        {bubble}
      </div>
      <button
        type="button"
        onClick={react}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        aria-label="Mitzu the cat. Press to pet her."
        data-pose={pose}
        className="pointer-events-auto relative block aspect-square w-full cursor-pointer rounded-2xl"
      >
        <span
          className={cn(
            "absolute inset-0 block",
            facingLeft && pose === "walk" && "-scale-x-100",
            pose === "walk" && "motion-safe:animate-[cat-bob_0.36s_ease-in-out_infinite]",
            pose === "happy" && "motion-safe:animate-[cat-hop_0.6s_ease-out_2]",
            pose === "sleep" && "breathe",
          )}
        >
          <img src={sitUrl} alt="" width={320} height={320} className={cn(frame, pose === "sit" ? "opacity-100" : "opacity-0")} />
          <img src={lookUrl} alt="" width={320} height={320} loading="lazy" className={cn(frame, pose === "look" ? "opacity-100" : "opacity-0")} />
          <img src={sleepUrl} alt="" width={320} height={320} loading="lazy" className={cn(frame, pose === "sleep" ? "opacity-100" : "opacity-0")} />
          <img src={happyUrl} alt="" width={320} height={320} loading="lazy" className={cn(frame, pose === "happy" ? "opacity-100" : "opacity-0")} />
          <span className={cn("absolute inset-0", pose === "walk" ? "opacity-100" : "opacity-0")}>
            <img src={walk1Url} alt="" width={320} height={320} loading="lazy" className="absolute inset-0 size-full object-contain object-bottom animate-[cat-step-a_0.36s_steps(1)_infinite]" />
            <img src={walk2Url} alt="" width={320} height={320} loading="lazy" className="absolute inset-0 size-full object-contain object-bottom animate-[cat-step-b_0.36s_steps(1)_infinite]" />
          </span>
        </span>
        {pose === "sleep" ? (
          <span aria-hidden className="absolute -top-1 right-1 font-display text-sm italic text-plum motion-safe:animate-[zzz_2.4s_ease-out_infinite]">
            z
          </span>
        ) : null}
      </button>
    </div>
  );
}
