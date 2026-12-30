import { describe, expect, it } from "vitest";
import { clampX, isBlocked, pickTargetX } from "@/lib/mitzu";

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
});
