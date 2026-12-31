import { useReducedMotion } from "framer-motion";
import { ArrowUp, Fish, Heart, LogOut, Sparkles } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import happyUrl from "@/assets/mitzu-happy.webp";
import lookUrl from "@/assets/mitzu-look.webp";
import petUrl from "@/assets/mitzu-pet.png";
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
import {
  bestScoreFrom,
  computeFlickVelocity,
  easedChaseVelocity,
  readBestScore,
  saveBestScore,
  shadowMetrics,
  squashStretchForPhase,
  type DragSample,
  type SquashPhase,
} from "@/lib/mitzu";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";

type RoomPose = "sit" | "look" | "walk" | "happy" | "pet";
type RoomMode = "rest" | "fetching" | "treating" | "crouching" | "jumping" | "petting" | "dragging";

type FloatingHeart = {
  id: number;
  x: number;
  y: number;
  size: "sm" | "md";
};

const BALL_R = 18;
const CAT_SIZE = 96;
const GRAVITY = 1280;
const BOUNCE = 0.68;
const WALL_BOUNCE = 0.76;
const FLOOR_PAD = 18;
const CROUCH_MS = 125;

const CATCH_LINES = ["caught it! ♡", "got the ball!", "yay! resting now", "meow! fun!"];
const TREAT_LINES = ["nom nom! yummy fish ♡", "best treat ever!", "munch munch… purrr ♡"];
const STROKE_LINES = [
  "purrr… Mitzu loves gentle pets ♡",
  "eyes closed, happy purrs ♡",
  "so cozy… keep going ♡",
];

export function PlayWithMitzuDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const { meow, purr, pop, bounce } = useSound();

  const stageRef = useRef<HTMLDivElement>(null);
  const ballElRef = useRef<HTMLDivElement>(null);
  const catElRef = useRef<HTMLButtonElement>(null);
  const catSquashRef = useRef<HTMLSpanElement>(null);
  const shadowElRef = useRef<HTMLDivElement>(null);

  const stageSize = useRef({ w: 540, h: 290 });
  const ball = useRef({ x: 340, y: 120, vx: 0, vy: 0, rot: 0, visible: false, activeMs: 0 });
  const treat = useRef({ x: 380, visible: false });
  const cat = useRef({ x: 270, y: 0, vx: 0, vy: 0, facingLeft: false });
  const squash = useRef<{ sx: number; sy: number; phase: SquashPhase; landMs: number }>({
    sx: 1,
    sy: 1,
    phase: "neutral",
    landMs: 0,
  });

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    samples: DragSample[];
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    samples: [],
  });

  const strokeRef = useRef({
    lastX: null as number | null,
    lastY: null as number | null,
    accumulated: 0,
    lastHeartMs: 0,
    lastPurrMs: 0,
  });

  const modeRef = useRef<RoomMode>("rest");
  const timerRef = useRef(0);
  const crouchTimerRef = useRef(0);
  const heartTimersRef = useRef<number[]>([]);
  const heartSeqRef = useRef(0);
  const rafRef = useRef(0);
  const bestRef = useRef(0);

  const [pose, setPose] = useState<RoomPose>("sit");
  const [facingLeft, setFacingLeft] = useState(false);
  const [ballVisible, setBallVisible] = useState(false);
  const [treatPos, setTreatPos] = useState<{ x: number; visible: boolean }>({
    x: 380,
    visible: false,
  });
  const [petting, setPetting] = useState(false);
  const [catches, setCatches] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [mood, setMood] = useState<string>(
    "Drag & flick the ball, stroke Mitzu, or pick an action!",
  );
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);

  const poseRef = useRef<RoomPose>("sit");
  const setPoseSafe = useCallback((next: RoomPose) => {
    if (poseRef.current !== next) {
      poseRef.current = next;
      setPose(next);
    }
  }, []);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
    if (crouchTimerRef.current) {
      window.clearTimeout(crouchTimerRef.current);
      crouchTimerRef.current = 0;
    }
  }, []);

  const spawnHearts = useCallback((count = 1) => {
    const nowItems: FloatingHeart[] = [];
    for (let i = 0; i < count; i += 1) {
      const id = ++heartSeqRef.current;
      nowItems.push({
        id,
        x: 24 + Math.random() * 48,
        y: -4 - i * 8,
        size: i % 2 === 0 ? "md" : "sm",
      });
      const tid = window.setTimeout(() => {
        setHearts((prev) => prev.filter((item) => item.id !== id));
      }, 980);
      heartTimersRef.current.push(tid);
    }
    setHearts((prev) => [...prev.slice(-4), ...nowItems]);
  }, []);

  const triggerPurrThrottled = useCallback(() => {
    const now = performance.now();
    if (now - strokeRef.current.lastPurrMs > 720) {
      strokeRef.current.lastPurrMs = now;
      purr();
    }
  }, [purr]);

  const recordCatch = useCallback(() => {
    setCatches((prev) => {
      const next = prev + 1;
      const nextBest = bestScoreFrom(next, bestRef.current);
      if (nextBest > bestRef.current) {
        bestRef.current = nextBest;
        setBestScore(nextBest);
        saveBestScore(nextBest);
      }
      return next;
    });
  }, []);

  const enterRest = useCallback(
    (delayMs = 0) => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = 0;
      }
      const apply = () => {
        modeRef.current = "rest";
        cat.current.vx = 0;
        ball.current.visible = false;
        treat.current.visible = false;
        setBallVisible(false);
        setTreatPos((prev) => ({ ...prev, visible: false }));
        setPetting(false);
        setPoseSafe("sit");
        setMood("Drag & flick the ball, stroke Mitzu, or pick an action!");
      };
      if (delayMs > 0) {
        timerRef.current = window.setTimeout(apply, delayMs);
      } else {
        apply();
      }
    },
    [setPoseSafe],
  );

  const renderPositions = useCallback(() => {
    const b = ball.current;
    const c = cat.current;
    const sq = squash.current;
    const floorY = stageSize.current.h - FLOOR_PAD;

    if (ballElRef.current) {
      ballElRef.current.style.transform = `translate3d(${b.x - BALL_R}px, ${b.y - BALL_R}px, 0) rotate(${b.rot}deg)`;
    }
    if (catElRef.current) {
      const catTop = floorY - CAT_SIZE + c.y;
      catElRef.current.style.transform = `translate3d(${c.x - CAT_SIZE / 2}px, ${catTop}px, 0)`;
    }
    if (catSquashRef.current) {
      catSquashRef.current.style.transform = reduce
        ? "none"
        : `scale(${sq.sx.toFixed(3)}, ${sq.sy.toFixed(3)})`;
    }
    if (shadowElRef.current) {
      const sm = shadowMetrics(c.y);
      const sx = reduce ? 1 : sm.scale * (1 + (sq.sx - 1) * 0.4);
      shadowElRef.current.style.transform = `translate3d(${c.x - 32}px, ${floorY - 6}px, 0) scaleX(${sx.toFixed(3)})`;
      shadowElRef.current.style.opacity = String(reduce ? 0.24 : sm.opacity);
    }
  }, [reduce]);

  const launchBallWithVelocity = useCallback(
    (startX: number, startY: number, vx: number, vy: number) => {
      clearTimers();
      treat.current.visible = false;
      setTreatPos((prev) => ({ ...prev, visible: false }));
      const { w, h } = stageSize.current;
      const clampedX = Math.min(Math.max(startX, BALL_R + 4), w - BALL_R - 4);
      const clampedY = Math.min(Math.max(startY, BALL_R + 4), h - FLOOR_PAD - BALL_R);

      ball.current = {
        x: clampedX,
        y: clampedY,
        vx,
        vy,
        rot: 0,
        visible: true,
        activeMs: 0,
      };
      setBallVisible(true);
      setPetting(false);
      modeRef.current = "fetching";
      setPoseSafe("look");
      setMood("Mitzu is chasing the ball…");
      pop();
      renderPositions();
    },
    [clearTimers, pop, renderPositions, setPoseSafe],
  );

  const throwBall = useCallback(
    (targetX?: number, targetY?: number) => {
      const { w, h } = stageSize.current;
      const c = cat.current;
      const startLeft = c.x > w / 2;
      const bx =
        targetX ??
        (startLeft ? Math.max(BALL_R + 28, w * 0.16) : Math.min(w - BALL_R - 28, w * 0.84));
      const by = targetY ?? Math.max(BALL_R + 26, h * 0.28);

      launchBallWithVelocity(
        c.x,
        Math.max(BALL_R + 24, h - FLOOR_PAD - CAT_SIZE * 0.65),
        (bx - c.x) * 1.45,
        Math.min(-340, (by - (h - FLOOR_PAD)) * 2.1),
      );
    },
    [launchBallWithVelocity],
  );

  const dropTreat = useCallback(() => {
    clearTimers();
    ball.current.visible = false;
    setBallVisible(false);
    setPetting(false);
    const { w } = stageSize.current;
    const goLeft = cat.current.x > w / 2;
    const tx = goLeft ? Math.max(54, w * 0.2) : Math.min(w - 54, w * 0.8);
    treat.current = { x: tx, visible: true };
    setTreatPos({ x: tx, visible: true });
    modeRef.current = "treating";
    setPoseSafe("look");
    setMood("Ooh, a fish treat! Here she comes…");
    pop();
  }, [clearTimers, pop, setPoseSafe]);

  const triggerJump = useCallback(() => {
    clearTimers();
    ball.current.visible = false;
    treat.current.visible = false;
    setBallVisible(false);
    setTreatPos((prev) => ({ ...prev, visible: false }));
    setPetting(false);
    cat.current.vx = 0;

    if (reduce) {
      modeRef.current = "jumping";
      setPoseSafe("happy");
      spawnHearts(1);
      setMood("Up she goes! 🐾");
      pop();
      enterRest(520);
      return;
    }

    // Distinct crouch anticipation -> tall takeoff stretch -> high arc -> landing squash.
    modeRef.current = "crouching";
    squash.current.phase = "crouch";
    setPoseSafe("look");
    setMood("Ready… big jump! 🐾");
    crouchTimerRef.current = window.setTimeout(() => {
      crouchTimerRef.current = 0;
      modeRef.current = "jumping";
      cat.current.vy = -465;
      squash.current.phase = "airborne";
      setPoseSafe("happy");
      spawnHearts(1);
      setMood("Up she goes! 🐾");
      pop();
      enterRest(960);
    }, CROUCH_MS);
  }, [clearTimers, enterRest, pop, reduce, setPoseSafe, spawnHearts]);

  const triggerPet = useCallback(() => {
    clearTimers();
    ball.current.visible = false;
    treat.current.visible = false;
    setBallVisible(false);
    setTreatPos((prev) => ({ ...prev, visible: false }));
    // Keep Mitzu peacefully grounded for Pet — completely distinct from Jump!
    cat.current.vx = 0;
    cat.current.vy = 0;
    cat.current.y = 0;
    squash.current.phase = "neutral";
    modeRef.current = "petting";
    setPoseSafe("pet");
    setPetting(false);
    window.requestAnimationFrame(() => setPetting(true));
    spawnHearts(3);
    triggerPurrThrottled();
    setMood("purrr… eyes closed, loving the pets ♡");
    enterRest(1450);
  }, [clearTimers, enterRest, setPoseSafe, spawnHearts, triggerPurrThrottled]);

  const handleStrokeMove = useCallback(
    (clientX: number, clientY: number) => {
      // Do not interrupt active dragging of the ball.
      if (dragRef.current.active) return;
      const s = strokeRef.current;
      if (s.lastX !== null && s.lastY !== null) {
        s.accumulated += Math.hypot(clientX - s.lastX, clientY - s.lastY);
      }
      s.lastX = clientX;
      s.lastY = clientY;

      if (s.accumulated < 18) return;
      s.accumulated = 0;

      if (modeRef.current === "fetching" || modeRef.current === "treating") return;

      clearTimers();
      cat.current.vx = 0;
      cat.current.vy = 0;
      cat.current.y = 0;
      squash.current.phase = "neutral";
      modeRef.current = "petting";
      setPoseSafe("pet");
      setPetting(true);
      triggerPurrThrottled();

      const now = performance.now();
      if (now - s.lastHeartMs > 280) {
        s.lastHeartMs = now;
        spawnHearts(1);
        setMood(
          STROKE_LINES[Math.floor(Math.random() * STROKE_LINES.length)] ??
            "purrr… Mitzu loves gentle pets ♡",
        );
      }

      timerRef.current = window.setTimeout(() => {
        if (modeRef.current === "rest" || modeRef.current === "petting") {
          modeRef.current = "rest";
          setPetting(false);
          setPoseSafe("sit");
          setMood("Drag & flick the ball, stroke Mitzu, or pick an action!");
        }
      }, 1250);
    },
    [clearTimers, setPoseSafe, spawnHearts, triggerPurrThrottled],
  );

  const resetStroke = useCallback(() => {
    strokeRef.current.lastX = null;
    strokeRef.current.lastY = null;
    strokeRef.current.accumulated = 0;
  }, []);

  useEffect(() => {
    if (!open) {
      cancelAnimationFrame(rafRef.current);
      clearTimers();
      for (const id of heartTimersRef.current) window.clearTimeout(id);
      heartTimersRef.current = [];
      return;
    }

    const savedBest = readBestScore();
    bestRef.current = savedBest;
    setBestScore(savedBest);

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
    cat.current = { x: w / 2, y: 0, vx: 0, vy: 0, facingLeft: false };
    squash.current = { sx: 1, sy: 1, phase: "neutral", landMs: 0 };
    ball.current.visible = false;
    treat.current.visible = false;
    dragRef.current.active = false;
    modeRef.current = "rest";
    setBallVisible(false);
    setTreatPos({ x: w * 0.8, visible: false });
    setPetting(false);
    setCatches(0);
    setHearts([]);
    setFacingLeft(false);
    setPoseSafe("sit");
    setMood("Drag & flick the ball, stroke Mitzu, or pick an action!");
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
      const sq = squash.current;

      // Vertical jump/hop gravity + landing squash detection
      if (c.y < 0 || c.vy < 0) {
        c.vy += GRAVITY * 0.95 * dt;
        c.y += c.vy * dt;
        sq.phase = "airborne";
        if (c.y >= 0) {
          c.y = 0;
          c.vy = 0;
          if (!reduce) {
            sq.phase = "land";
            sq.landMs = 150;
          } else {
            sq.phase = "neutral";
          }
        }
      } else if (sq.phase === "land") {
        sq.landMs -= dt * 1000;
        if (sq.landMs <= 0) {
          sq.phase = "neutral";
        }
      }

      // Smoothly blend squash & stretch scale toward phase target.
      const targetScale = squashStretchForPhase(sq.phase, c.vy);
      const scaleRate = sq.phase === "crouch" || sq.phase === "land" ? 20 : 12;
      const sAlpha = Math.min(1, dt * scaleRate);
      sq.sx += (targetScale.scaleX - sq.sx) * sAlpha;
      sq.sy += (targetScale.scaleY - sq.sy) * sAlpha;

      // Single-shot fetch physics with eased in/out chase velocity.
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

        const targetX = Math.min(Math.max(b.x, CAT_SIZE / 2 + 8), sw - CAT_SIZE / 2 - 8);
        const dx = targetX - c.x;

        if (b.activeMs > 180) {
          c.vx = easedChaseVelocity(c.vx, dx, 340, dt, 120);
          c.x += c.vx * dt;
          c.x = Math.min(Math.max(c.x, CAT_SIZE / 2 + 8), sw - CAT_SIZE / 2 - 8);

          if (Math.abs(c.vx) > 20) {
            const left = c.vx < 0;
            if (c.facingLeft !== left) {
              c.facingLeft = left;
              setFacingLeft(left);
            }
            setPoseSafe("walk");
          } else if (Math.abs(dx) <= 22) {
            setPoseSafe("look");
          }

          const ballLowEnough = floorY - (b.y + BALL_R) < 92;
          const caught = Math.abs(b.x - c.x) < 42 && ballLowEnough && b.activeMs > 480;
          if (caught || b.activeMs > 4200) {
            b.visible = false;
            c.vx = 0;
            setBallVisible(false);
            if (c.y >= -2 && !reduce) {
              c.vy = -215;
              sq.phase = "airborne";
            }
            modeRef.current = "rest";
            setPoseSafe("happy");
            recordCatch();
            spawnHearts(1);
            meow();
            const line =
              CATCH_LINES[Math.floor(Math.random() * CATCH_LINES.length)] ?? "caught it! ♡";
            setMood(line);
            enterRest(950);
          }
        }
      }

      // Eased sprint to eat the fish treat.
      if (modeRef.current === "treating" && treat.current.visible) {
        const dx = treat.current.x - c.x;
        c.vx = easedChaseVelocity(c.vx, dx, 300, dt, 105);
        c.x += c.vx * dt;
        c.x = Math.min(Math.max(c.x, CAT_SIZE / 2 + 8), sw - CAT_SIZE / 2 - 8);

        if (Math.abs(c.vx) > 16) {
          const left = c.vx < 0;
          if (c.facingLeft !== left) {
            c.facingLeft = left;
            setFacingLeft(left);
          }
          setPoseSafe("walk");
        }

        if (Math.abs(dx) < 28) {
          treat.current.visible = false;
          c.vx = 0;
          setTreatPos((prev) => ({ ...prev, visible: false }));
          if (c.y >= -2 && !reduce) {
            c.vy = -195;
            sq.phase = "airborne";
          }
          modeRef.current = "rest";
          setPoseSafe("happy");
          spawnHearts(2);
          purr();
          setMood(
            TREAT_LINES[Math.floor(Math.random() * TREAT_LINES.length)] ??
              "nom nom! yummy fish ♡",
          );
          enterRest(1150);
        }
      }

      renderPositions();
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafRef.current);
      clearTimers();
      for (const id of heartTimersRef.current) window.clearTimeout(id);
      heartTimersRef.current = [];
    };
  }, [
    bounce,
    clearTimers,
    enterRest,
    meow,
    open,
    purr,
    recordCatch,
    reduce,
    renderPositions,
    setPoseSafe,
    spawnHearts,
  ]);

  const onStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("button") || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    clearTimers();
    treat.current.visible = false;
    setTreatPos((prev) => ({ ...prev, visible: false }));
    setPetting(false);

    // Begin drag-and-flick tracking immediately so dragging pulls & flings the ball smoothly.
    event.currentTarget.setPointerCapture(event.pointerId);
    const now = performance.now();
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: x,
      startY: y,
      samples: [{ x, y, t: now }],
    };

    modeRef.current = "dragging";
    cat.current.vx = 0;
    ball.current = {
      x: Math.min(Math.max(x, BALL_R), rect.width - BALL_R),
      y: Math.min(Math.max(y, BALL_R), rect.height - FLOOR_PAD - BALL_R),
      vx: 0,
      vy: 0,
      rot: ball.current.rot,
      visible: true,
      activeMs: 0,
    };
    setBallVisible(true);
    setPoseSafe("look");
    setMood("Release to flick the ball!");
    renderPositions();
  };

  const onStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== event.pointerId) return;
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX - rect.left, BALL_R), rect.width - BALL_R);
    const y = Math.min(Math.max(event.clientY - rect.top, BALL_R), rect.height - FLOOR_PAD - BALL_R);
    const now = performance.now();

    const samples = dragRef.current.samples;
    samples.push({ x, y, t: now });
    // Keep a short rolling window (~140ms) for accurate flick velocity.
    while (samples.length > 2 && now - samples[0]!.t > 140) {
      samples.shift();
    }

    ball.current.x = x;
    ball.current.y = y;
    const left = x < cat.current.x;
    if (cat.current.facingLeft !== left) {
      cat.current.facingLeft = left;
      setFacingLeft(left);
    }
    renderPositions();
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== event.pointerId) return;
    const { samples, startX, startY } = dragRef.current;
    dragRef.current.active = false;
    dragRef.current.pointerId = null;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const last = samples[samples.length - 1];
    const draggedDist = last ? Math.hypot(last.x - startX, last.y - startY) : 0;
    const { vx, vy } = computeFlickVelocity(samples, 980);
    const speed = Math.hypot(vx, vy);

    if (draggedDist > 12 && speed > 90) {
      // Flick with the user's real drag velocity (slight lift when almost horizontal).
      const launchVy = Math.abs(vy) < 120 ? vy - 180 : vy;
      launchBallWithVelocity(ball.current.x, ball.current.y, vx, launchVy);
    } else {
      throwBall(ball.current.x, ball.current.y);
    }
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
            Catches: {catches} · Best: {bestScore}
          </p>
        </DialogHeader>

        {/* Quiet cozy illustrated cat room stage */}
        <div
          ref={stageRef}
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="relative h-64 w-full cursor-grab touch-none select-none overflow-hidden rounded-xl border border-border bg-[#f7efe6] active:cursor-grabbing sm:h-72"
        >
          <img
            src="/assets/aistudio/image_f28baaad.png"
            alt=""
            aria-hidden
            draggable={false}
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 size-full object-cover object-bottom"
          />

          {/* Soft floor shadow beneath Mitzu — shrinks and softens as she jumps */}
          <div
            ref={shadowElRef}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 h-3 w-16 rounded-full bg-ink/45 blur-[3px] will-change-transform"
          />

          {/* Fish treat marker */}
          {treatPos.visible ? (
            <div
              aria-hidden
              style={{ left: `${treatPos.x}px`, bottom: `${FLOOR_PAD + 4}px` }}
              className="pointer-events-none absolute -translate-x-1/2 rounded-full border border-sky bg-sky-soft px-2.5 py-1.5 text-primary shadow-soft motion-safe:animate-[chip-float_1.6s_ease-in-out_infinite]"
            >
              <Fish className="size-5" />
            </div>
          ) : null}

          {/* Mitzu */}
          <button
            ref={catElRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerPet();
            }}
            onPointerMove={(e) => {
              handleStrokeMove(e.clientX, e.clientY);
            }}
            onPointerLeave={resetStroke}
            onPointerUp={resetStroke}
            aria-label="Pet or stroke Mitzu"
            className="absolute left-0 top-0 size-[96px] cursor-pointer touch-none rounded-2xl will-change-transform focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span
              ref={catSquashRef}
              className="block size-full origin-bottom will-change-transform"
            >
              <span
                className={cn(
                  "block size-full origin-bottom transition-transform duration-300 ease-in-out",
                  facingLeft && pose === "walk" && "-scale-x-100",
                  pose === "walk" && "motion-safe:animate-[cat-bob_0.3s_ease-in-out_infinite]",
                  petting && pose === "pet" && "motion-safe:animate-[cat-nuzzle_0.85s_ease-in-out_infinite]",
                )}
              >
                <img
                  src={sitUrl}
                  alt=""
                  width={240}
                  height={240}
                  className={cn(frameClass, pose === "sit" ? "opacity-100" : "opacity-0")}
                />
                <img
                  src={lookUrl}
                  alt=""
                  width={240}
                  height={240}
                  className={cn(frameClass, pose === "look" ? "opacity-100" : "opacity-0")}
                />
                <img
                  src={happyUrl}
                  alt=""
                  width={240}
                  height={240}
                  className={cn(frameClass, pose === "happy" ? "opacity-100" : "opacity-0")}
                />
                <img
                  src={petUrl}
                  alt=""
                  width={320}
                  height={320}
                  className={cn(frameClass, pose === "pet" ? "opacity-100" : "opacity-0")}
                />
                <span
                  className={cn("absolute inset-0", pose === "walk" ? "opacity-100" : "opacity-0")}
                >
                  <img
                    src={walk1Url}
                    alt=""
                    width={240}
                    height={240}
                    className="pointer-events-none absolute inset-0 size-full object-contain object-bottom animate-[cat-step-a_0.28s_steps(1)_infinite]"
                  />
                  <img
                    src={walk2Url}
                    alt=""
                    width={240}
                    height={240}
                    className="pointer-events-none absolute inset-0 size-full object-contain object-bottom animate-[cat-step-b_0.28s_steps(1)_infinite]"
                  />
                </span>
              </span>
            </span>

            {hearts.map((heart) => (
              <span
                key={heart.id}
                aria-hidden
                style={{ left: `${heart.x}px`, top: `${heart.y}px` }}
                className={cn(
                  "pointer-events-none absolute text-primary motion-safe:animate-[zzz_1s_ease-out_both]",
                  heart.size === "md" ? "text-lg" : "text-sm",
                )}
              >
                ♡
              </span>
            ))}
          </button>

          {/* Yarn ball (appears when dragged or thrown, disappears once caught) */}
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
            <button
              type="button"
              onClick={dropTreat}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-lavender-soft"
            >
              <Fish className="size-4" /> Treat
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
