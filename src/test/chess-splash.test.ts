import { describe, expect, it } from "vitest";
import {
  computeSplashFrame,
  isValidKnightMove,
  SPLASH_COLORS,
  SPLASH_COLS,
  SPLASH_DURATION_MS,
  SPLASH_PATH,
  SPLASH_ROWS,
} from "@/lib/chess-splash";

describe("chess splash tour", () => {
  it("uses the exact requested palette and ~3.5s duration", () => {
    expect(SPLASH_COLORS).toEqual({
      background: "#fafafc",
      name: "#161328",
      accent: "#4a427a",
      dot: "#635b8c",
      piece: "#000000",
    });
    expect(SPLASH_DURATION_MS).toBe(3500);
  });

  it("visits 6 distinct 6x3 squares via valid knight L-moves spelling adrita", () => {
    expect(SPLASH_COLS).toBe(6);
    expect(SPLASH_ROWS).toBe(3);
    expect(SPLASH_PATH.map((step) => step.letter).join("")).toBe("adrita");

    const seen = new Set<string>();
    for (let i = 0; i < SPLASH_PATH.length; i += 1) {
      const sq = SPLASH_PATH[i]!.square;
      expect(sq.row).toBeGreaterThanOrEqual(0);
      expect(sq.row).toBeLessThan(SPLASH_ROWS);
      expect(sq.col).toBeGreaterThanOrEqual(0);
      expect(sq.col).toBeLessThan(SPLASH_COLS);
      const key = `${sq.row},${sq.col}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);

      if (i > 0) {
        expect(isValidKnightMove(SPLASH_PATH[i - 1]!.square, sq)).toBe(true);
      }
    }
  });

  it("computes deterministic scrub frames from start to final adrita. morph", () => {
    const start = computeSplashFrame(0);
    expect(start.percent).toBe(0);
    expect(start.revealedCount).toBe(1);
    expect(start.boardOpacity).toBe(1);
    expect(start.assembleProgress).toBe(0);
    expect(start.dotMorph).toBe(0);

    const mid = computeSplashFrame(0.45);
    expect(mid.percent).toBe(45);
    expect(mid.revealedCount).toBeGreaterThanOrEqual(3);
    expect(mid.boardOpacity).toBe(1);

    const end = computeSplashFrame(1);
    expect(end.percent).toBe(100);
    expect(end.revealedCount).toBe(6);
    expect(end.boardOpacity).toBe(0);
    expect(end.assembleProgress).toBe(1);
    expect(end.dotMorph).toBe(1);
  });
});
