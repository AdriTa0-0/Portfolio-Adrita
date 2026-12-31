import { Chess, type Color, type Move, type PieceSymbol } from "chess.js";

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Simple center/advancement bonuses indexed from White's perspective (a8 = 0, h1 = 63).
const PAWN_BONUS = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 25, 25, 10, 5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -20, -20, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];

const CENTER_BONUS = [
  -20, -10, -10, -10, -10, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 10, 15, 15, 10, 0, -10,
  -10, 5, 15, 20, 20, 15, 5, -10,
  -10, 0, 15, 20, 20, 15, 0, -10,
  -10, 5, 10, 15, 15, 10, 5, -10,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -20, -10, -10, -10, -10, -10, -10, -20,
];

export function randomSide(random: () => number = Math.random): Color {
  return random() < 0.5 ? "w" : "b";
}

const SIDE_STORAGE_KEY = "adrita-auw-chess-side";

export function nextAlternatingSide(previous: string | null): Color {
  return previous === "w" ? "b" : "w";
}

/**
 * Alternates the player's side between White and Black on every full page refresh.
 * Returns White on the very first visit or if storage is unavailable.
 */
export function readAndFlipChessSide(): Color {
  if (typeof window === "undefined") return "w";
  try {
    const previous = window.localStorage.getItem(SIDE_STORAGE_KEY);
    const next = nextAlternatingSide(previous);
    window.localStorage.setItem(SIDE_STORAGE_KEY, next);
    return next;
  } catch {
    return "w";
  }
}

function evaluateBoard(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === "w" ? -100000 : 100000;
  }
  if (game.isDraw() || game.isStalemate()) {
    return 0;
  }

  let score = 0;
  const board = game.board();
  for (let r = 0; r < 8; r++) {
    const row = board[r];
    if (!row) continue;
    for (let c = 0; c < 8; c++) {
      const piece = row[c];
      if (!piece) continue;
      const base = PIECE_VALUES[piece.type];
      const idx = piece.color === "w" ? r * 8 + c : (7 - r) * 8 + c;
      let posBonus = 0;
      if (piece.type === "p") posBonus = PAWN_BONUS[idx] ?? 0;
      else if (piece.type === "n" || piece.type === "b") posBonus = CENTER_BONUS[idx] ?? 0;
      score += piece.color === "w" ? base + posBonus : -(base + posBonus);
    }
  }
  return score;
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
): number {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game);
  }

  const moves = game.moves();
  if (maximizing) {
    let best = -Infinity;
    for (const move of moves) {
      game.move(move);
      const val = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      game.move(move);
      const val = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  }
}

/**
 * Picks a sensible legal move for the side to move using a fast depth-2 alpha-beta search.
 * Small tie-breaking jitter keeps games lively and varied.
 */
export function pickComputerMove(
  fen: string,
  random: () => number = Math.random,
): Move | null {
  const game = new Chess(fen);
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;

  const maximizing = game.turn() === "w";
  let bestScore = maximizing ? -Infinity : Infinity;
  let candidates: Move[] = [];

  for (const move of moves) {
    game.move(move);
    const score = minimax(game, 1, -Infinity, Infinity, !maximizing);
    game.undo();

    if (maximizing) {
      if (score > bestScore + 8) {
        bestScore = score;
        candidates = [move];
      } else if (Math.abs(score - bestScore) <= 8) {
        if (score > bestScore) bestScore = score;
        candidates.push(move);
      }
    } else {
      if (score < bestScore - 8) {
        bestScore = score;
        candidates = [move];
      } else if (Math.abs(score - bestScore) <= 8) {
        if (score < bestScore) bestScore = score;
        candidates.push(move);
      }
    }
  }

  return candidates[Math.floor(random() * candidates.length)] ?? moves[0] ?? null;
}

const SORT_ORDER: Record<PieceSymbol, number> = { q: 0, r: 1, b: 2, n: 3, p: 4, k: 5 };

export function getCapturedPieces(history: Move[]): {
  byWhite: PieceSymbol[];
  byBlack: PieceSymbol[];
} {
  const byWhite: PieceSymbol[] = [];
  const byBlack: PieceSymbol[] = [];
  for (const move of history) {
    if (!move.captured) continue;
    if (move.color === "w") byWhite.push(move.captured);
    else byBlack.push(move.captured);
  }
  byWhite.sort((a, b) => SORT_ORDER[a] - SORT_ORDER[b]);
  byBlack.sort((a, b) => SORT_ORDER[a] - SORT_ORDER[b]);
  return { byWhite, byBlack };
}

export const PIECE_GLYPHS: Record<Color, Record<PieceSymbol, string>> = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
};
