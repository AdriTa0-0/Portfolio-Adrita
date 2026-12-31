// Pure rules for where Mitzu may stand. No DOM or React in here, so the
// "never block buttons, links or fields" promise is unit-testable.

export type Range = { left: number; right: number };
export type Rect = { left: number; right: number; top: number; bottom: number };
export type Point = { x: number; y: number };
export type Pose = "walk" | "sit" | "look" | "sleep" | "happy";

export const EDGE_MARGIN = 12;

export function clampX(x: number, viewportWidth: number, catWidth: number, margin = EDGE_MARGIN): number {
  const max = Math.max(margin, viewportWidth - catWidth - margin);
  return Math.min(Math.max(x, margin), max);
}

export function clampPoint(
  point: Point,
  viewportWidth: number,
  viewportHeight: number,
  catSize: number,
  margin = EDGE_MARGIN,
  topMargin = 76,
): Point {
  const maxX = Math.max(margin, viewportWidth - catSize - margin);
  const maxY = Math.max(topMargin, viewportHeight - catSize - margin);
  return {
    x: Math.min(Math.max(point.x, margin), maxX),
    y: Math.min(Math.max(point.y, topMargin), maxY),
  };
}

/** True when a cat standing at x would cover any blocked range (with a little breathing room). */
export function isBlocked(x: number, catWidth: number, blocked: Range[], gap = 8): boolean {
  return blocked.some((range) => x < range.right + gap && x + catWidth > range.left - gap);
}

/** True when a cat at (x, y) would overlap any 2D blocked rect. */
export function isRectBlocked(x: number, y: number, catSize: number, blocked: Rect[], gap = 6): boolean {
  return blocked.some(
    (rect) =>
      x < rect.right + gap &&
      x + catSize > rect.left - gap &&
      y < rect.bottom + gap &&
      y + catSize > rect.top - gap,
  );
}

/** True when a straight walk segment from `from` to `to` would cross an exclusion rect (e.g. chessboard). */
export function segmentHitsRect(
  from: Point,
  to: Point,
  catSize: number,
  rect: Rect,
  gap = 12,
  samples = 14,
): boolean {
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    if (isRectBlocked(x, y, catSize, [rect], gap)) return true;
  }
  return false;
}

type PickArgs = {
  viewportWidth: number;
  catWidth: number;
  blocked: Range[];
  random: () => number;
  /** A spot Mitzu would like, e.g. under the cursor. Used only if it is free. */
  preferred?: number;
  attempts?: number;
};

/** A free x to walk to, or null when the whole floor is taken (Mitzu then stays put). */
export function pickTargetX({ viewportWidth, catWidth, blocked, random, preferred, attempts = 16 }: PickArgs): number | null {
  if (preferred !== undefined) {
    const x = clampX(preferred, viewportWidth, catWidth);
    if (!isBlocked(x, catWidth, blocked)) return x;
  }
  const span = Math.max(0, viewportWidth - catWidth - EDGE_MARGIN * 2);
  for (let i = 0; i < attempts; i += 1) {
    const x = clampX(EDGE_MARGIN + random() * span, viewportWidth, catWidth);
    if (!isBlocked(x, catWidth, blocked)) return x;
  }
  return null;
}

type Pick2DArgs = {
  viewportWidth: number;
  viewportHeight: number;
  catSize: number;
  /** Hard blocks (links, buttons, inputs). Never overlap these. */
  controls: Rect[];
  /** Soft blocks (paragraphs, headings, code blocks). Avoided when free margins exist. */
  reading: Rect[];
  random: () => number;
  attempts?: number;
};

/**
 * Picks an active 2D roaming target anywhere across the screen (up, down, left, right).
 * Prefers open margins clear of both interactive controls and reading text, falling back
 * to any control-free spot if the viewport is tightly packed.
 */
export function pickTarget2D({
  viewportWidth,
  viewportHeight,
  catSize,
  controls,
  reading,
  random,
  attempts = 28,
}: Pick2DArgs): Point | null {
  const topMargin = 76;
  const spanX = Math.max(0, viewportWidth - catSize - EDGE_MARGIN * 2);
  const spanY = Math.max(0, viewportHeight - catSize - EDGE_MARGIN - topMargin);
  let fallback: Point | null = null;

  for (let i = 0; i < attempts; i += 1) {
    const candidate = clampPoint(
      {
        x: EDGE_MARGIN + random() * spanX,
        y: topMargin + random() * spanY,
      },
      viewportWidth,
      viewportHeight,
      catSize,
      EDGE_MARGIN,
      topMargin,
    );
    if (isRectBlocked(candidate.x, candidate.y, catSize, controls, 8)) continue;
    if (!isRectBlocked(candidate.x, candidate.y, catSize, reading, 4)) return candidate;
    if (!fallback) fallback = candidate;
  }

  // Fallback along side/bottom margins so Mitzu stays lively even on dense sections.
  const marginCandidates: Point[] = [
    { x: EDGE_MARGIN, y: topMargin + random() * spanY },
    { x: viewportWidth - catSize - EDGE_MARGIN, y: topMargin + random() * spanY },
    { x: EDGE_MARGIN + random() * spanX, y: viewportHeight - catSize - EDGE_MARGIN },
  ];
  for (const raw of marginCandidates) {
    const pt = clampPoint(raw, viewportWidth, viewportHeight, catSize, EDGE_MARGIN, topMargin);
    if (!isRectBlocked(pt.x, pt.y, catSize, controls, 6)) return pt;
  }

  return fallback;
}

/** What Mitzu does next when idle — weighted toward lively wandering while keeping occasional naps. */
export function nextIdlePose(random: () => number, compact: boolean): Exclude<Pose, "happy"> {
  const roll = random();
  const walk = compact ? 0.55 : 0.72;
  if (roll < walk) return "walk";
  if (roll < walk + 0.1) return "sit";
  if (roll < walk + 0.18) return "look";
  return "sleep";
}

export type Side = "left" | "right";
export type Level = "bottom" | "top";
export type Perch = `${Level}-${Side}`;
export type PerchAction = "rest" | "sleep" | "walk-across" | "crawl-up" | "slide-down";

export const TOP_PERCH_MARGIN = 82;

export function perchSide(perch: Perch): Side {
  return perch.endsWith("left") ? "left" : "right";
}

export function perchLevel(perch: Perch): Level {
  return perch.startsWith("top") ? "top" : "bottom";
}

/** Exact viewport coordinate for one of Mitzu's four calm resting corners (left/right, bottom/top). */
export function perchPoint(
  perch: Perch,
  viewportWidth: number,
  viewportHeight: number,
  catSize: number,
  margin = EDGE_MARGIN,
  topMargin = TOP_PERCH_MARGIN,
): Point {
  const side = perchSide(perch);
  const level = perchLevel(perch);
  const x = side === "left" ? margin : Math.max(margin, viewportWidth - catSize - margin);
  const y = level === "top" ? topMargin : Math.max(topMargin, viewportHeight - catSize - margin);
  return { x, y };
}

/**
 * Lively transition picker for Mitzu's side perches.
 * Keeps brief calm pauses (sit/sleep) while favoring frequent movement:
 * walking across left↔right, crawling up the side wall, and sliding down
 * leaving brief claw marks.
 */
export function chooseNextPerchAction(
  current: Perch,
  random: () => number,
): { action: PerchAction; target: Perch } {
  const side = perchSide(current);
  const level = perchLevel(current);
  const oppositeSide: Side = side === "left" ? "right" : "left";
  const roll = random();

  if (roll < 0.18) return { action: "rest", target: current };
  if (roll < 0.34) return { action: "sleep", target: current };

  // Remaining 66%: active movement between side perches.
  const moveRoll = (roll - 0.34) / 0.66;
  if (moveRoll < 0.42) {
    return { action: "walk-across", target: `${level}-${oppositeSide}` };
  }
  if (level === "bottom") {
    return { action: "crawl-up", target: `top-${side}` };
  }
  return { action: "slide-down", target: `bottom-${side}` };
}

/* ---------- Play with Mitzu room physics & persistence helpers ---------- */

export const MITZU_BEST_SCORE_KEY = "adrita-mitzu-best-catches";

export type DragSample = { x: number; y: number; t: number };
export type SquashPhase = "neutral" | "crouch" | "airborne" | "land";

/** Ground shadow shrinks and fades gently as Mitzu rises above the floor (y < 0). */
export function shadowMetrics(
  altitudeY: number,
  maxJumpHeight = 140,
): { scale: number; opacity: number } {
  const height = Math.max(0, -altitudeY);
  const ratio = Math.min(1, height / Math.max(1, maxJumpHeight));
  return {
    scale: Number((1 - ratio * 0.52).toFixed(3)),
    opacity: Number((0.28 - ratio * 0.18).toFixed(3)),
  };
}

/** Eases Mitzu's horizontal running speed up on takeoff and down as she nears her target. */
export function easedChaseVelocity(
  currentVx: number,
  dx: number,
  maxSpeed: number,
  dt: number,
  slowRadius = 110,
): number {
  const absDist = Math.abs(dx);
  if (absDist < 2) {
    return currentVx * Math.max(0, 1 - dt * 14);
  }
  const dir = Math.sign(dx);
  // Smooth ease-out as she gets close to the ball or treat.
  const proximity = Math.min(1, absDist / Math.max(1, slowRadius));
  const easedFactor = 0.28 + 0.72 * proximity;
  const desiredVx = dir * maxSpeed * easedFactor;
  // Ease-in acceleration when starting from rest, faster braking when approaching.
  const blendRate = Math.abs(desiredVx) > Math.abs(currentVx) ? 7.5 : 10.5;
  const alpha = Math.min(1, dt * blendRate);
  return currentVx + (desiredVx - currentVx) * alpha;
}

/** Computes a clamped throw velocity (px/s) from a short rolling buffer of pointer drag samples. */
export function computeFlickVelocity(
  samples: DragSample[],
  maxSpeed = 980,
): { vx: number; vy: number } {
  if (samples.length < 2) return { vx: 0, vy: 0 };
  const last = samples[samples.length - 1]!;
  // Use a sample ~40-140ms earlier when available for smoother velocity estimation.
  let first = samples[0]!;
  for (let i = samples.length - 2; i >= 0; i -= 1) {
    const candidate = samples[i]!;
    const dtMs = last.t - candidate.t;
    if (dtMs >= 30) {
      first = candidate;
      break;
    }
  }
  const dtSec = Math.max(0.016, (last.t - first.t) / 1000);
  const rawVx = (last.x - first.x) / dtSec;
  const rawVy = (last.y - first.y) / dtSec;
  const speed = Math.hypot(rawVx, rawVy);
  if (speed <= maxSpeed) return { vx: rawVx, vy: rawVy };
  const scale = maxSpeed / speed;
  return { vx: rawVx * scale, vy: rawVy * scale };
}

/** Squash & stretch scale target for Mitzu's jump anticipation, takeoff/airborne, and landing phases. */
export function squashStretchForPhase(
  phase: SquashPhase,
  vy = 0,
): { scaleX: number; scaleY: number } {
  if (phase === "crouch") return { scaleX: 1.16, scaleY: 0.82 };
  if (phase === "land") return { scaleX: 1.18, scaleY: 0.8 };
  if (phase === "airborne") {
    const stretch = Math.min(0.18, (Math.abs(vy) / 420) * 0.16);
    return {
      scaleX: Number((1 - stretch * 0.72).toFixed(3)),
      scaleY: Number((1 + stretch).toFixed(3)),
    };
  }
  return { scaleX: 1, scaleY: 1 };
}

export function bestScoreFrom(current: number, best: number): number {
  return Math.max(0, Math.floor(Math.max(current, best)));
}

export function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(MITZU_BEST_SCORE_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(MITZU_BEST_SCORE_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // Ignore storage quota or private-browsing failures.
  }
}
