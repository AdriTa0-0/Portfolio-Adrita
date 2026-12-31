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
    expect(chooseNextPerchAction("bottom-right", () => 0.55)).toEqual({
      action: "sleep",
      target: "bottom-right",
    });
    expect(chooseNextPerchAction("bottom-left", () => 0.78)).toEqual({
      action: "walk-across",
      target: "bottom-right",
    });
    expect(chooseNextPerchAction("bottom-left", () => 0.95)).toEqual({
      action: "crawl-up",
      target: "top-left",
    });
    expect(chooseNextPerchAction("top-right", () => 0.95)).toEqual({
      action: "slide-down",
      target: "bottom-right",
    });
  });
});

