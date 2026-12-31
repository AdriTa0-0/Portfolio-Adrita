import { describe, expect, it } from "vitest";
import {
  clampPoint,
  clampX,
  isBlocked,
  isRectBlocked,
  pickTarget2D,
  pickTargetX,
  segmentHitsRect,
} from "@/lib/mitzu";

describe("Mitzu's safe movement", () => {
  it("stays inside the screen", () => {
    expect(clampX(-50, 1000, 100)).toBe(12);
    expect(clampX(5000, 1000, 100)).toBe(888);
  });

  it("treats a spot over a button as blocked", () => {
    const button = [{ left: 400, right: 520 }];
    expect(isBlocked(450, 100, button)).toBe(true);
    expect(isBlocked(350, 100, button)).toBe(true);
    expect(isBlocked(100, 100, button)).toBe(false);
  });

  it("never picks a spot that covers a control", () => {
    const blocked = [{ left: 0, right: 500 }];
    let seed = 0;
    const random = () => {
      seed = (seed + 0.137) % 1;
      return seed;
    };
    for (let i = 0; i < 50; i += 1) {
      const x = pickTargetX({ viewportWidth: 1000, catWidth: 100, blocked, random });
      expect(x).not.toBeNull();
      expect(isBlocked(x ?? 0, 100, blocked)).toBe(false);
    }
  });

  it("ignores the cursor when the cursor is over a control", () => {
    const blocked = [{ left: 600, right: 900 }];
    const x = pickTargetX({ viewportWidth: 1000, catWidth: 100, blocked, random: () => 0.1, preferred: 700 });
    expect(isBlocked(x ?? 0, 100, blocked)).toBe(false);
  });

  it("stays put when the whole floor is covered", () => {
    const x = pickTargetX({ viewportWidth: 1000, catWidth: 100, blocked: [{ left: 0, right: 1000 }], random: () => 0.5 });
    expect(x).toBeNull();
  });

  it("clamps 2D roaming points within safe viewport bounds", () => {
    expect(clampPoint({ x: -20, y: 10 }, 1200, 800, 64)).toEqual({ x: 12, y: 76 });
    expect(clampPoint({ x: 2000, y: 1200 }, 1200, 800, 64)).toEqual({ x: 1124, y: 724 });
  });

  it("prefers open 2D margins away from reading blocks and controls", () => {
    const controls = [{ left: 0, right: 100, top: 0, bottom: 800 }];
    const reading = [{ left: 200, right: 900, top: 150, bottom: 650 }];
    let seed = 0.2;
    const random = () => {
      seed = (seed + 0.19) % 1;
      return seed;
    };
    for (let i = 0; i < 20; i += 1) {
      const pt = pickTarget2D({
        viewportWidth: 1200,
        viewportHeight: 800,
        catSize: 64,
        controls,
        reading,
        random,
      });
      expect(pt).not.toBeNull();
      expect(isRectBlocked(pt!.x, pt!.y, 64, controls, 6)).toBe(false);
    }
  });

  it("detects straight walk paths that cross the chessboard exclusion box", () => {
    const board = { left: 400, right: 800, top: 200, bottom: 600 };
    expect(segmentHitsRect({ x: 200, y: 380 }, { x: 950, y: 380 }, 64, board)).toBe(true);
    expect(segmentHitsRect({ x: 100, y: 100 }, { x: 100, y: 700 }, 64, board)).toBe(false);
  });

  it("places calm perches strictly on left/right edges at top or bottom", async () => {
    const { perchPoint } = await import("@/lib/mitzu");
    expect(perchPoint("bottom-left", 1200, 800, 64)).toEqual({ x: 12, y: 724 });
    expect(perchPoint("bottom-right", 1200, 800, 64)).toEqual({ x: 1124, y: 724 });
    expect(perchPoint("top-left", 1200, 800, 64)).toEqual({ x: 12, y: 82 });
    expect(perchPoint("top-right", 1200, 800, 64)).toEqual({ x: 1124, y: 82 });
  });

  it("walks across left↔right, crawls up from bottom, and slides down from top", async () => {
    const { chooseNextPerchAction } = await import("@/lib/mitzu");
    expect(chooseNextPerchAction("bottom-left", () => 0.1)).toEqual({
      action: "rest",
      target: "bottom-left",
    });
    expect(chooseNextPerchAction("bottom-right", () => 0.25)).toEqual({
      action: "sleep",
      target: "bottom-right",
    });
    expect(chooseNextPerchAction("bottom-left", () => 0.5)).toEqual({
      action: "walk-across",
      target: "bottom-right",
    });
    expect(chooseNextPerchAction("bottom-left", () => 0.85)).toEqual({
      action: "crawl-up",
      target: "top-left",
    });
    expect(chooseNextPerchAction("top-right", () => 0.85)).toEqual({
      action: "slide-down",
      target: "bottom-right",
    });
  });

  it("shrinks and softens the floor shadow as Mitzu jumps higher", async () => {
    const { shadowMetrics } = await import("@/lib/mitzu");
    const ground = shadowMetrics(0);
    const mid = shadowMetrics(-70);
    const peak = shadowMetrics(-140);
    expect(ground.scale).toBe(1);
    expect(mid.scale).toBeLessThan(ground.scale);
    expect(peak.scale).toBeLessThan(mid.scale);
    expect(peak.opacity).toBeLessThan(ground.opacity);
  });

  it("eases running speed in from rest and slows down near the target", async () => {
    const { easedChaseVelocity } = await import("@/lib/mitzu");
    const start = easedChaseVelocity(0, 250, 340, 0.02);
    expect(start).toBeGreaterThan(0);
    expect(start).toBeLessThan(340);

    const near = easedChaseVelocity(300, 12, 340, 0.02);
    expect(near).toBeLessThan(300);

    const arrived = easedChaseVelocity(120, 0.5, 340, 0.02);
    expect(arrived).toBeLessThan(120);
  });

  it("calculates and clamps drag-and-flick launch velocities", async () => {
    const { computeFlickVelocity } = await import("@/lib/mitzu");
    const gentle = computeFlickVelocity([
      { x: 100, y: 200, t: 0 },
      { x: 120, y: 180, t: 100 },
    ]);
    expect(gentle.vx).toBeCloseTo(200, 0);
    expect(gentle.vy).toBeCloseTo(-200, 0);

    const huge = computeFlickVelocity(
      [
        { x: 0, y: 0, t: 0 },
        { x: 500, y: -500, t: 50 },
      ],
      980,
    );
    expect(Math.hypot(huge.vx, huge.vy)).toBeLessThanOrEqual(980.01);
  });

  it("applies crouch, airborne stretch, and landing squash scales", async () => {
    const { squashStretchForPhase } = await import("@/lib/mitzu");
    const crouch = squashStretchForPhase("crouch");
    const airborne = squashStretchForPhase("airborne", -400);
    const land = squashStretchForPhase("land");
    const neutral = squashStretchForPhase("neutral");

    expect(crouch.scaleX).toBeGreaterThan(1);
    expect(crouch.scaleY).toBeLessThan(1);
    expect(airborne.scaleX).toBeLessThan(1);
    expect(airborne.scaleY).toBeGreaterThan(1);
    expect(land.scaleX).toBeGreaterThan(1);
    expect(land.scaleY).toBeLessThan(1);
    expect(neutral).toEqual({ scaleX: 1, scaleY: 1 });
  });

  it("tracks and persists the best catch score safely", async () => {
    const { bestScoreFrom, readBestScore, saveBestScore, MITZU_BEST_SCORE_KEY } = await import(
      "@/lib/mitzu"
    );
    window.localStorage.removeItem(MITZU_BEST_SCORE_KEY);
    expect(readBestScore()).toBe(0);
    expect(bestScoreFrom(3, 5)).toBe(5);
    expect(bestScoreFrom(7, 5)).toBe(7);
    saveBestScore(7);
    expect(readBestScore()).toBe(7);
    window.localStorage.removeItem(MITZU_BEST_SCORE_KEY);
  });
});

