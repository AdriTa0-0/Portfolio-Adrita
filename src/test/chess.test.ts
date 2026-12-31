import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { getCapturedPieces, nextAlternatingSide, pickComputerMove, randomSide } from "@/lib/chessAi";

describe("chess AI helpers", () => {
  it("assigns white or black randomly", () => {
    expect(randomSide(() => 0.1)).toBe("w");
    expect(randomSide(() => 0.9)).toBe("b");
  });

  it("alternates sides on every refresh", () => {
    expect(nextAlternatingSide(null)).toBe("w");
    expect(nextAlternatingSide("w")).toBe("b");
    expect(nextAlternatingSide("b")).toBe("w");
  });

  it("picks a legal opening move", () => {
    const start = new Chess();
    const move = pickComputerMove(start.fen(), () => 0.25);
    expect(move).not.toBeNull();
    const applied = start.move(move!);
    expect(applied.san).toBeTruthy();
  });

  it("tracks captured pieces sorted by value", () => {
    const game = new Chess();
    game.move("e4");
    game.move("d5");
    game.move("exd5");
    const captured = getCapturedPieces(game.history({ verbose: true }));
    expect(captured.byWhite).toEqual(["p"]);
    expect(captured.byBlack).toEqual([]);
  });
});
