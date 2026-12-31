import { describe, expect, it } from "vitest";
import {
  angleToWedgeIndex,
  computeEyePairOffset,
  computeMitzuGaze,
  computePupilVector,
  describeWedgePath,
  getLampComplaint,
  LAMP_COMPLAINT_LINES,
  lerpValue,
  polarToCartesian,
} from "@/lib/radial-nav";

describe("radial-nav helpers", () => {
  it("maps angles cleanly to all 8 radial wedges starting at 12 o'clock", () => {
    expect(angleToWedgeIndex(0, -100, 8)).toBe(0); // 0° top (Home)
    expect(angleToWedgeIndex(70, -70, 8)).toBe(1); // 45° top-right
    expect(angleToWedgeIndex(100, 0, 8)).toBe(2); // 90° right
    expect(angleToWedgeIndex(70, 70, 8)).toBe(3); // 135° bottom-right
    expect(angleToWedgeIndex(0, 100, 8)).toBe(4); // 180° bottom
    expect(angleToWedgeIndex(-70, 70, 8)).toBe(5); // 225° bottom-left
    expect(angleToWedgeIndex(-100, 0, 8)).toBe(6); // 270° left
    expect(angleToWedgeIndex(-70, -70, 8)).toBe(7); // 315° top-left
  });

  it("computes clamped cursor-tracking eye offsets", () => {
    expect(computeEyePairOffset(0, 0)).toEqual({ x: 0, y: 0 });
    expect(computeEyePairOffset(0.4, 0.3)).toEqual({ x: 0, y: 0 });

    const farRight = computeEyePairOffset(300, 0, 5);
    expect(farRight.x).toBe(5);
    expect(farRight.y).toBe(0);

    const diag = computeEyePairOffset(100, 100, 5);
    expect(diag.x).toBeGreaterThan(0);
    expect(diag.y).toBeGreaterThan(0);
    expect(Math.hypot(diag.x, diag.y)).toBeLessThanOrEqual(5.01);
  });

  it("returns Mitzu gaze direction and pauses to look down outside radius", () => {
    expect(computeMitzuGaze(300, 0, 240)).toBe("down");
    expect(computeMitzuGaze(0, 250, 240)).toBe("down");
    expect(computeMitzuGaze(-90, 0, 240)).toBe("left");
    expect(computeMitzuGaze(90, 0, 240)).toBe("right");
    expect(computeMitzuGaze(10, -20, 240)).toBe("center");
  });

  it("computes continuous clamped pupil vectors and smooth lerp convergence", () => {
    const away = computePupilVector(300, 0, 230, 7.6, 4.4);
    expect(away.isNear).toBe(false);
    expect(away.x).toBe(0);
    expect(away.y).toBeGreaterThan(2);

    const left = computePupilVector(-150, 0, 230, 7.6, 4.4);
    expect(left.isNear).toBe(true);
    expect(left.x).toBeCloseTo(-7.6, 2);
    expect(left.y).toBeCloseTo(0, 2);

    const center = computePupilVector(0, 0, 230, 7.6, 4.4);
    expect(center).toEqual({ isNear: true, x: 0, y: 0 });

    const upRight = computePupilVector(80, -60, 230, 7.6, 4.4);
    expect(upRight.isNear).toBe(true);
    expect(upRight.x).toBeGreaterThan(0);
    expect(upRight.y).toBeLessThan(0);

    let v = 0;
    for (let i = 0; i < 40; i++) v = lerpValue(v, 10, 0.16);
    expect(v).toBeCloseTo(10, 1);
  });

  it("builds valid SVG annular sector wedge paths", () => {
    const top = polarToCartesian(100, 100, 60, 0);
    expect(top.x).toBeCloseTo(100, 4);
    expect(top.y).toBeCloseTo(40, 4);

    const path = describeWedgePath(100, 100, 52, 92, -20, 20);
    expect(path).toMatch(/^M .+ A 92 92 0 0 1 .+ L .+ A 52 52 0 0 0 .+ Z$/);

    const largePath = describeWedgePath(100, 100, 52, 92, 0, 220);
    expect(largePath).toContain(" 1 1 ");
    expect(largePath).toContain(" 1 0 ");
  });

  it("rotates funny lamp complaint lines starting with the requested line", () => {
    expect(getLampComplaint(0)).toBe("Human, I WASN'T DONE typing!");
    expect(getLampComplaint(1)).toBe(LAMP_COMPLAINT_LINES[1]);
    expect(getLampComplaint(LAMP_COMPLAINT_LINES.length)).toBe(LAMP_COMPLAINT_LINES[0]);
    expect(getLampComplaint(-1)).toBe(LAMP_COMPLAINT_LINES[LAMP_COMPLAINT_LINES.length - 1]);
  });
});
