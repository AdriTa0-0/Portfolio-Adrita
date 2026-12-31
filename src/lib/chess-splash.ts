// Pure math and verified L-move tour for the 6x3 chess-themed intro splash.

export type BoardSquare = { row: number; col: number };

export const SPLASH_COLS = 6;
export const SPLASH_ROWS = 3;
export const SPLASH_DURATION_MS = 3500;
export const SPLASH_LETTERS = ["a", "d", "r", "i", "t", "a"] as const;

export const SPLASH_COLORS = {
  background: "#fafafc",
  name: "#161328",
  accent: "#4a427a",
  dot: "#635b8c",
  piece: "#000000",
} as const;

/**
 * Six distinct squares on a 6x3 board connected purely by legal knight L-moves:
 * (0,0) -> (1,2) -> (0,4) -> (2,5) -> (1,3) -> (2,1)
 */
export const SPLASH_PATH: ReadonlyArray<{ letter: string; square: BoardSquare }> = [
  { letter: "a", square: { row: 0, col: 0 } },
  { letter: "d", square: { row: 1, col: 2 } },
  { letter: "r", square: { row: 0, col: 4 } },
  { letter: "i", square: { row: 2, col: 5 } },
  { letter: "t", square: { row: 1, col: 3 } },
  { letter: "a", square: { row: 2, col: 1 } },
];

export function isValidKnightMove(from: BoardSquare, to: BoardSquare): boolean {
  const dr = Math.abs(to.row - from.row);
  const dc = Math.abs(to.col - from.col);
  return (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
}

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export type SplashFrame = {
  progress: number;
  percent: number;
  /** Number of letters (0..6) already stamped on board squares. */
  revealedCount: number;
  /** Continuous board coordinates (in cell units, 0..cols-1 / 0..rows-1). */
  knightPos: BoardSquare;
  /** Vertical hop lift ratio (0..1) while knight arcs between squares. */
  knightHop: number;
  /** 0..1 opacity of the 6x3 chessboard background. */
  boardOpacity: number;
  /** 0..1 progress of letters gliding into the aligned "adrita" wordmark. */
  assembleProgress: number;
  /** 0..1 morph blend from the black knight piece into the trailing dot. */
  dotMorph: number;
};

/**
 * Computes every visual parameter for the chess splash from normalized progress (0..1).
 * Because it is a pure function of progress, scrubbing the pawn handle forward or
 * backward moves the knight, letters, board fade, and final morph deterministically.
 */
export function computeSplashFrame(rawProgress: number): SplashFrame {
  const progress = clampProgress(rawProgress);
  const percent = Math.round(progress * 100);

  // 0.00 -> 0.72: knight hops across the 6 squares, dropping each letter as it lands.
  const tourEnd = 0.72;
  const totalSteps = SPLASH_PATH.length - 1; // 5 hops
  let knightPos: BoardSquare = { ...SPLASH_PATH[0]!.square };
  let knightHop = 0;
  let revealedCount = 1;

  if (progress <= tourEnd) {
    const scaled = (progress / tourEnd) * totalSteps;
    const stepIndex = Math.min(totalSteps - 1, Math.floor(scaled));
    const localT = scaled - stepIndex;
    const from = SPLASH_PATH[stepIndex]!.square;
    const to = SPLASH_PATH[stepIndex + 1]!.square;
    const eased = easeInOutQuad(Math.min(1, localT));

    knightPos = {
      row: from.row + (to.row - from.row) * eased,
      col: from.col + (to.col - from.col) * eased,
    };
    knightHop = Math.sin(Math.min(1, localT) * Math.PI);
    // Stamp the first letter immediately; stamp each destination once the knight lands near it.
    revealedCount = Math.min(
      SPLASH_PATH.length,
      stepIndex + 1 + (localT >= 0.86 ? 1 : 0),
    );
  } else {
    knightPos = { ...SPLASH_PATH[SPLASH_PATH.length - 1]!.square };
    knightHop = 0;
    revealedCount = SPLASH_PATH.length;
  }

  // Board fades gently as the knight finishes the tour.
  const boardOpacity =
    progress <= 0.68
      ? 1
      : progress >= 0.84
        ? 0
        : Number((1 - easeOutCubic((progress - 0.68) / 0.16)).toFixed(3));

  // Letters glide from scattered squares into the clean centered "adrita" line.
  const assembleProgress =
    progress <= 0.72
      ? 0
      : progress >= 0.92
        ? 1
        : Number(easeOutCubic((progress - 0.72) / 0.2).toFixed(3));

  // Knight morphs cleanly into the trailing #635b8c dot during assembly.
  const dotMorph =
    progress <= 0.78
      ? 0
      : progress >= 0.93
        ? 1
        : Number(easeOutCubic((progress - 0.78) / 0.15).toFixed(3));

  return {
    progress,
    percent,
    revealedCount,
    knightPos,
    knightHop,
    boardOpacity,
    assembleProgress,
    dotMorph,
  };
}
