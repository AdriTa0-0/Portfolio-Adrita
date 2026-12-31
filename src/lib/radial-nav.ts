// Pure geometry & smoothing helpers for the footer radial wheel & Hero Mitzu live eye tracking.

export type MitzuGaze = "down" | "left" | "center" | "right";

export function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/**
 * Generates an SVG annular sector (wedge/petal) path centered at (cx, cy),
 * spanning [startAngleDeg, endAngleDeg] where 0° is straight up (12 o'clock).
 */
export function describeWedgePath(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngleDeg: number,
  endAngleDeg: number,
): string {
  const outerStart = polarToCartesian(cx, cy, outerRadius, startAngleDeg);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, endAngleDeg);
  const innerEnd = polarToCartesian(cx, cy, innerRadius, endAngleDeg);
  const innerStart = polarToCartesian(cx, cy, innerRadius, startAngleDeg);
  const largeArc = endAngleDeg - startAngleDeg > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

/**
 * Maps a pointer vector (dx, dy) relative to the wheel center to the nearest
 * wedge index (0..count-1) where index 0 is centered at 12 o'clock (top).
 */
export function angleToWedgeIndex(dx: number, dy: number, count: number): number {
  const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const norm = ((rawDeg % 360) + 360) % 360;
  const step = 360 / count;
  const shifted = (norm + step / 2) % 360;
  return Math.floor(shifted / step) % count;
}

/**
 * Computes the offset (x, y) for the two tiny tracking eye dots inside the
 * center hub so they look cleanly toward the cursor angle without clipping.
 */
export function computeEyePairOffset(
  dx: number,
  dy: number,
  maxOffset = 5.2,
): { x: number; y: number } {
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return { x: 0, y: 0 };
  const clamped = Math.min(maxOffset, dist * 0.11);
  return {
    x: Number(((dx / dist) * clamped).toFixed(2)),
    y: Number(((dy / dist) * clamped).toFixed(2)),
  };
}

/**
 * Determines which way the Hero desk Mitzu should look given pointer offset
 * from her face center. Returns "down" (resume typing) when cursor is far away.
 */
export function computeMitzuGaze(dx: number, dy: number, triggerRadius = 240): MitzuGaze {
  const dist = Math.hypot(dx, dy);
  if (dist > triggerRadius) return "down";
  if (dx < -42) return "left";
  if (dx > 42) return "right";
  return "center";
}

/**
 * Computes continuous clamped pupil offset (in SVG eye units) for Hero Mitzu's
 * live eyeballs. When the cursor is outside triggerRadius, returns a gentle
 * downward offset so she watches her keyboard while typing.
 */
export function computePupilVector(
  dx: number,
  dy: number,
  triggerRadius = 230,
  maxX = 7.4,
  maxY = 4.6,
): { isNear: boolean; x: number; y: number } {
  const dist = Math.hypot(dx, dy);
  if (dist > triggerRadius) {
    return { isNear: false, x: 0, y: Number((maxY * 0.72).toFixed(2)) };
  }
  if (dist < 1) {
    return { isNear: true, x: 0, y: 0 };
  }
  const intensity = Math.min(1, dist / 95);
  const nx = dx / dist;
  const ny = dy / dist;
  return {
    isNear: true,
    x: Number((nx * maxX * intensity).toFixed(2)),
    y: Number((ny * maxY * intensity).toFixed(2)),
  };
}

/** Smooth damped linear interpolation step used by rAF eye-tracking loops. */
export function lerpValue(current: number, target: number, factor = 0.14): number {
  return current + (target - current) * factor;
}

export const LAMP_COMPLAINT_LINES = [
  "Human, I WASN'T DONE typing!",
  "Hey! I was debugging that!",
  "Do NOT touch my desk lamp.",
  "Meow!! Lights back ON, please.",
  "Rude. Almost pushed to main.",
] as const;

export const LAMP_PULL_THRESHOLD_PX = 14;

/** Picks the next rotating complaint message when Mitzu snaps the lamp back on. */
export function getLampComplaint(index: number): string {
  const safeIdx = ((index % LAMP_COMPLAINT_LINES.length) + LAMP_COMPLAINT_LINES.length) % LAMP_COMPLAINT_LINES.length;
  return LAMP_COMPLAINT_LINES[safeIdx] ?? LAMP_COMPLAINT_LINES[0];
}
