import { useReducedMotion } from "framer-motion";
import { ArrowUp, Heart, LogOut, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import happyUrl from "@/assets/mitzu-happy.webp";
import lookUrl from "@/assets/mitzu-look.webp";
import sitUrl from "@/assets/mitzu-sit.webp";
import walk1Url from "@/assets/mitzu-walk1.webp";
import walk2Url from "@/assets/mitzu-walk2.webp";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";

type RoomPose = "sit" | "look" | "walk" | "happy";
type RoomMode = "rest" | "fetching" | "jumping" | "spinning";

const BALL_R = 18;
const CAT_SIZE = 96;
const GRAVITY = 1280;
const BOUNCE = 0.68;
const WALL_BOUNCE = 0.76;
const FLOOR_PAD = 18;

const CATCH_LINES = ["caught it! ♡", "got the ball!", "yay! resting now", "meow! fun!"];

export function PlayWithMitzuDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const { meow, pop, bounce } = useSound();

  const stageRef = useRef<HTMLDivElement>(null);
  const ballElRef = useRef<HTMLDivElement>(null);
  const catElRef = useRef<HTMLButtonElement>(null);

  const stageSize = useRef({ w: 540, h: 290 });
  const ball = useRef({ x: 340, y: 120, vx: 0, vy: 0, rot: 0, visible: false, activeMs: 0 });
  const cat = useRef({ x: 270, y: 0, vy: 0, facingLeft: false });
  const modeRef = useRef<RoomMode>("rest");
  const timerRef = useRef(0);
  const rafRef = useRef(0);

  const [pose, setPose] = useState<RoomPose>("sit");
  const [facingLeft, setFacingLeft] = useState(false);
  const [ballVisible, setBallVisible] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [catches, setCatches] = useState(0);
  const [mood, setMood] = useState<string>("Mitzu is resting. Pick an action to play!");
  const [heartKey, setHeartKey] = useState(0);

  const poseRef = useRef<RoomPose>("sit");
  const setPoseSafe = useCallback((next: RoomPose) => {
    if (poseRef.current !== next) {
      poseRef.current = next;
      setPose(next);
    }
  }, []);

  const clearActionTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
  }, []);

  const enterRest = useCallback(
    (delayMs = 0) => {
      clearActionTimer();
      const apply = () => {
        modeRef.current = "rest";
        ball.current.visible = false;
        setBallVisible(false);
        setSpinning(false);
        setPoseSafe("sit");
        setMood("Mitzu is resting. Pick an action to play!");
      };
      if (delayMs > 0) {
        timerRef.current = window.setTimeout(apply, delayMs);
      } else {
        apply();
      }
    },
    [clearActionTimer, setPoseSafe],
  );

  const renderPositions = useCallback(() => {
    const b = ball.current;
    const c = cat.current;
    const floorY = stageSize.current.h - FLOOR_PAD;
    if (ballElRef.current) {
      ballElRef.current.style.transform = `translate3d(${b.x - BALL_R}px, ${b.y - BALL_R}px, 0) rotate(${b.rot}deg)`;
    }
    if (catElRef.current) {
      const catTop = floorY - CAT_SIZE + c.y;
      catElRef.current.style.transform = `translate3d(${c.x - CAT_SIZE / 2}px, ${catTop}px, 0)`;
    }
  }, []);

  const throwBall = useCallback(
    (targetX?: number, targetY?: number) => {
      clearActionTimer();
      const { w, h } = stageSize.current;
      const c = cat.current;
      const startLeft = c.x > w / 2;
      const bx = targetX ?? (startLeft ? Math.max(BALL_R + 28, w * 0.16) : Math.min(w - BALL_R - 28, w * 0.84));
      const by = targetY ?? Math.max(BALL_R + 26, h * 0.28);

      // Toss the ball across the stage away from Mitzu so she sprints to catch it.
      ball.current = {
        x: c.x,
        y: Math.max(BALL_R + 24, h - FLOOR_PAD - CAT_SIZE * 0.65),
        vx: (bx - c.x) * 1.45,
        vy: Math.min(-340, (by - (h - FLOOR_PAD)) * 2.1),
        rot: 0,
        visible: true,
        activeMs: 0,
      };
      setBallVisible(true);
      setSpinning(false);
      modeRef.current = "fetching";
      setPoseSafe("look");
      setMood("Mitzu is chasing the ball…");
      pop();
      renderPositions();
    },
    [clearActionTimer, pop, renderPositions, setPoseSafe],
  );

  const triggerJump = useCallback(() => {
    clearActionTimer();
    ball.current.visible = false;
    setBallVisible(false);
    setSpinning(false);
    modeRef.current = "jumping";
    cat.current.vy = reduce ? 0 : -390;
    setPoseSafe("happy");
    setHeartKey((k) => k + 1);
    setMood("Up she goes! 🐾");
    pop();
    enterRest(reduce ? 450 : 900);
  }, [clearActionTimer, enterRest, pop, reduce, setPoseSafe]);

  const triggerPet = useCallback(() => {
    clearActionTimer();
    ball.current.visible = false;
    setBallVisible(false);
    modeRef.current = "spinning";
    setPoseSafe("happy");
    setSpinning(false);
    // Re-trigger the CSS 360° turn cleanly on consecutive pets.
    window.requestAnimationFrame(() => setSpinning(true));
    if (cat.current.y >= -2 && !reduce) cat.current.vy = -170;
    setHeartKey((k) => k + 1);
    meow();
    setMood("purrr! ♡ turning around happily");
    enterRest(1150);
  }, [clearActionTimer, enterRest, meow, reduce, setPoseSafe]);

  useEffect(() => {
    if (!open) {
      cancelAnimationFrame(rafRef.current);
      clearActionTimer();
      return;
    }

    const stage = stageRef.current;
    const measure = () => {
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        stageSize.current = { w: rect.width, h: rect.height };
      }
    };
    measure();

    const { w } = stageSize.current;
    cat.current = { x: w / 2, y: 0, vy: 0, facingLeft: false };
    ball.current.visible = false;
    modeRef.current = "rest";
    setBallVisible(false);
    setSpinning(false);
    setCatches(0);
    setFacingLeft(false);
    setPoseSafe("sit");
    setMood("Mitzu is resting. Pick an action to play!");
    renderPositions();

    const ro = new ResizeObserver(() => {
      measure();
      const nw = stageSize.current.w;
      const nh = stageSize.current.h;
      cat.current.x = Math.min(Math.max(cat.current.x, CAT_SIZE / 2 + 8), nw - CAT_SIZE / 2 - 8);
      ball.current.x = Math.min(Math.max(ball.current.x, BALL_R), nw - BALL_R);
      ball.current.y = Math.min(Math.max(ball.current.y, BALL_R), nh - FLOOR_PAD - BALL_R);
      renderPositions();
    });
    if (stage) ro.observe(stage);

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const { w: sw, h: sh } = stageSize.current;
      const floorY = sh - FLOOR_PAD;
      const b = ball.current;
      const c = cat.current;

      // Vertical jump/hop gravity
      if (c.y < 0 || c.vy < 0) {
        c.vy += GRAVITY * 0.95 * dt;
        c.y += c.vy * dt;
        if (c.y >= 0) {
          c.y = 0;
          c.vy = 0;
        }
      }

      // Single-shot fetch physics: ball arcs & bounces, Mitzu runs to catch it, then ball disappears.
      if (modeRef.current === "fetching" && b.visible) {
        b.activeMs += dt * 1000;
        b.vy += GRAVITY * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vx * dt * 2.2;

        if (b.x - BALL_R < 0) {
          b.x = BALL_R;
          const speed = Math.abs(b.vx);
          b.vx = speed * WALL_BOUNCE;
          if (speed > 120) bounce(Math.min(1, speed / 500));
        } else if (b.x + BALL_R > sw) {
          b.x = sw - BALL_R;
          const speed = Math.abs(b.vx);
          b.vx = -speed * WALL_BOUNCE;
          if (speed > 120) bounce(Math.min(1, speed / 500));
        }

        if (b.y - BALL_R < 0) {
          b.y = BALL_R;
          b.vy = Math.abs(b.vy) * WALL_BOUNCE;
        } else if (b.y + BALL_R >= floorY) {
          b.y = floorY - BALL_R;
          const impact = Math.abs(b.vy);
          if (impact > 90) {
            b.vy = -impact * BOUNCE;
            bounce(Math.min(1, impact / 600));
          } else {
            b.vy = 0;
          }
          b.vx *= Math.pow(0.95, dt * 60);
        }

        // Wait briefly (~320ms) after launch so Mitzu visibly sprints after it.
        const targetX = Math.min(Math.max(b.x, CAT_SIZE / 2 + 8), sw - CAT_SIZE / 2 - 8);
        const dx = targetX - c.x;
        const chaseSpeed = 290;

        if (b.activeMs > 260) {
          if (Math.abs(dx) > 22) {
            c.x += Math.sign(dx) * Math.min(Math.abs(dx), chaseSpeed * dt);
            const left = dx < 0;
            if (c.facingLeft !== left) {
              c.facingLeft = left;
              setFacingLeft(left);
            }
            setPoseSafe("walk");
          }

          const ballLowEnough = floorY - (b.y + BALL_R) < 90;
          const caught = Math.abs(b.x - c.x) < 42 && ballLowEnough && b.activeMs > 580;
          if (caught || b.activeMs > 4200) {
            b.visible = false;
            setBallVisible(false);
            if (c.y >= -2 && !reduce) c.vy = -210;
            modeRef.current = "rest";
            setPoseSafe("happy");
            setCatches((n) => n + 1);
            setHeartKey((k) => k + 1);
            meow();
            const line = CATCH_LINES[Math.floor(Math.random() * CATCH_LINES.length)] ?? "caught it! ♡";
            setMood(line);
            enterRest(950);
          }
        }
      }

      renderPositions();
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafRef.current);
      clearActionTimer();
    };
  }, [bounce, clearActionTimer, enterRest, meow, open, reduce, renderPositions, setPoseSafe]);

  const onStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("button") || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    throwBall(event.clientX - rect.left, event.clientY - rect.top);
  };

  const frameClass = "pointer-events-none absolute inset-0 size-full object-contain object-bottom";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-4 rounded-2xl border-border bg-card p-5 sm:p-6">
        <DialogHeader className="flex flex-row items-start justify-between gap-4 text-left">
          <div>
            <DialogTitle className="font-display text-2xl font-medium text-ink">
              Play with Mitzu
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">
              {mood}
            </DialogDescription>
          </div>
          <p className="mr-6 shrink-0 font-mono text-xs tabular-nums text-plum">
            Catches: {catches}
          </p>
        </DialogHeader>

        {/* Quiet cozy playroom stage */}
        <div
          ref={stageRef}
          onPointerDown={onStagePointerDown}
          className="dot-grid relative h-64 w-full touch-none select-none overflow-hidden rounded-xl border border-border bg-lavender-soft/55 sm:h-72"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[18px] border-t border-border bg-mist"
          />

          {/* Mitzu */}
          <button
            ref={catElRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerPet();
            }}
            aria-label="Pet Mitzu"
            className="absolute left-0 top-0 size-[96px] cursor-pointer rounded-2xl will-change-transform focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span
              className={cn(
                "block size-full transition-transform duration-700 ease-in-out",
                facingLeft && pose === "walk" && "-scale-x-100",
                pose === "walk" && "motion-safe:animate-[cat-bob_0.3s_ease-in-out_infinite]",
                spinning && "motion-safe:animate-[cat-spin_0.75s_ease-in-out_1]",
              )}
            >
              <img src={sitUrl} alt="" width={240} height={240} className={cn(frameClass, pose === "sit" ? "opacity-100" : "opacity-0")} />
              <img src={lookUrl} alt="" width={240} height={240} className={cn(frameClass, pose === "look" ? "opacity-100" : "opacity-0")} />
              <img src={happyUrl} alt="" width={240} height={240} className={cn(frameClass, pose === "happy" ? "opacity-100" : "opacity-0")} />
              <span className={cn("absolute inset-0", pose === "walk" ? "opacity-100" : "opacity-0")}>
                <img src={walk1Url} alt="" width={240} height={240} className="pointer-events-none absolute inset-0 size-full object-contain object-bottom animate-[cat-step-a_0.28s_steps(1)_infinite]" />
                <img src={walk2Url} alt="" width={240} height={240} className="pointer-events-none absolute inset-0 size-full object-contain object-bottom animate-[cat-step-b_0.28s_steps(1)_infinite]" />
              </span>
            </span>

            {heartKey > 0 ? (
              <span
                key={heartKey}
                aria-hidden
                className="pointer-events-none absolute -top-2 right-2 text-lg text-primary motion-safe:animate-[zzz_1s_ease-out_both]"
              >
                ♡
              </span>
            ) : null}
          </button>

          {/* Yarn ball (appears only when thrown, disappears once caught) */}
          <div
            ref={ballElRef}
            aria-hidden
            className={cn(
              "pointer-events-none absolute left-0 top-0 grid size-9 place-items-center rounded-full border border-primary/30 bg-lavender shadow-soft will-change-transform transition-opacity duration-150",
              ballVisible ? "opacity-100" : "opacity-0",
            )}
          >
            <svg viewBox="0 0 24 24" className="size-full text-primary/60" fill="none">
              <path
                d="M4 11c4-1 12-1 16 1M5 16c4-3 10-5 15-4M9 4c1 5 3 11 6 16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* One-shot controls + clear Exit Play button */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => throwBall()}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Sparkles className="size-4" /> Throw Ball
            </button>
            <button
              type="button"
              onClick={triggerJump}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-lavender-soft"
            >
              <ArrowUp className="size-4" /> Jump
            </button>
            <button
              type="button"
              onClick={triggerPet}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-lavender-soft"
            >
              <Heart className="size-4" /> Pet
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-mist px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-lavender-soft"
          >
            <LogOut className="size-4" /> Exit Play
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
