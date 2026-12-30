// Pure rules for where Mitzu may stand. No DOM or React in here, so the
// "never block buttons, links or fields" promise is unit-testable.

export type Range = { left: number; right: number };
export type Pose = "walk" | "sit" | "look" | "sleep" | "happy";

export const EDGE_MARGIN = 12;

export function clampX(x: number, viewportWidth: number, catWidth: number, margin = EDGE_MARGIN): number {
  const max = Math.max(margin, viewportWidth - catWidth - margin);
  return Math.min(Math.max(x, margin), max);
}

/** True when a cat standing at x would cover any blocked range (with a little breathing room). */
export function isBlocked(x: number, catWidth: number, blocked: Range[], gap = 8): boolean {
  return blocked.some((range) => x < range.right + gap && x + catWidth > range.left - gap);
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

/** What Mitzu does next when idle. Small screens get fewer walks. */
export function nextIdlePose(random: () => number, compact: boolean): Exclude<Pose, "happy"> {
  const roll = random();
  const walk = compact ? 0.3 : 0.5;
  if (roll < walk) return "walk";
  if (roll < walk + 0.22) return "sit";
  if (roll < walk + 0.4) return "look";
  return "sleep";
}
