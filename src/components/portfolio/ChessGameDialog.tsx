import { Chess, type Color, type Move, type PieceSymbol, type Square } from "chess.js";
import { RotateCcw, Shuffle, Undo2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getCapturedPieces,
  pickComputerMove,
  PIECE_GLYPHS,
  randomSide,
} from "@/lib/chessAi";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;
const PROMOTIONS: PieceSymbol[] = ["q", "r", "b", "n"];

type PendingPromotion = { from: Square; to: Square };

export function ChessGameDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { chessMove, chessCapture } = useSound();
  const gameRef = useRef<Chess>(new Chess());
  const aiTimer = useRef<number>(0);

  const [playerColor, setPlayerColor] = useState<Color>(() => randomSide());
  const [fen, setFen] = useState<string>(() => gameRef.current.fen());
  const [history, setHistory] = useState<Move[]>([]);
  const [selected, setSelected] = useState<Square | null>(null);
  const [pendingPromo, setPendingPromo] = useState<PendingPromotion | null>(null);
  const [thinking, setThinking] = useState(false);

  const syncState = useCallback(() => {
    setFen(gameRef.current.fen());
    setHistory(gameRef.current.history({ verbose: true }));
  }, []);

  const clearAiTimer = useCallback(() => {
    if (aiTimer.current) {
      window.clearTimeout(aiTimer.current);
      aiTimer.current = 0;
    }
  }, []);

  const startNewGame = useCallback(
    (side?: Color) => {
      clearAiTimer();
      const nextSide = side ?? randomSide();
      gameRef.current = new Chess();
      setPlayerColor(nextSide);
      setSelected(null);
      setPendingPromo(null);
      setThinking(false);
      syncState();
    },
    [clearAiTimer, syncState],
  );

  // Randomize a fresh match whenever the dialog opens.
  useEffect(() => {
    if (open) {
      startNewGame();
    } else {
      clearAiTimer();
      setThinking(false);
    }
    return clearAiTimer;
  }, [clearAiTimer, open, startNewGame]);

  // Computer takes its turn automatically when it's not the player's turn.
  useEffect(() => {
    if (!open) return;
    const game = gameRef.current;
    if (game.isGameOver() || game.turn() === playerColor) {
      setThinking(false);
      return;
    }

    setThinking(true);
    clearAiTimer();
    aiTimer.current = window.setTimeout(() => {
      const move = pickComputerMove(gameRef.current.fen());
      if (move) {
        const applied = gameRef.current.move(move);
        if (applied.captured) chessCapture();
        else chessMove();
        syncState();
      }
      setThinking(false);
    }, 520);

    return clearAiTimer;
  }, [chessCapture, chessMove, clearAiTimer, fen, open, playerColor, syncState]);

  const game = useMemo(() => new Chess(fen), [fen]);
  const lastMove = history[history.length - 1] ?? null;
  const captured = useMemo(() => getCapturedPieces(history), [history]);
  const legalMovesForSelected = useMemo(() => {
    if (!selected) return [];
    return game.moves({ square: selected, verbose: true });
  }, [game, selected]);

  const isPlayerTurn = !game.isGameOver() && !thinking && game.turn() === playerColor;

  const kingInCheckSquare = useMemo((): Square | null => {
    if (!game.inCheck()) return null;
    const turn = game.turn();
    const board = game.board();
    for (let r = 0; r < 8; r++) {
      const row = board[r];
      if (!row) continue;
      for (let c = 0; c < 8; c++) {
        const piece = row[c];
        if (piece && piece.type === "k" && piece.color === turn) {
          return `${FILES[c]}${RANKS[r]}` as Square;
        }
      }
    }
    return null;
  }, [game]);

  const statusText = useMemo(() => {
    if (game.isCheckmate()) {
      const winner = game.turn() === "w" ? "Black" : "White";
      return game.turn() === playerColor
        ? `Checkmate · Computer (${winner}) wins`
        : `Checkmate · You (${winner}) win!`;
    }
    if (game.isStalemate()) return "Stalemate · Draw";
    if (game.isDraw()) return "Draw";
    if (thinking) return "Computer is thinking…";
    if (game.inCheck()) return "Check! Your turn";
    return game.turn() === playerColor
      ? `Your turn (${playerColor === "w" ? "White" : "Black"})`
      : "Computer's turn";
  }, [game, playerColor, thinking]);

  const tryMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    try {
      const applied = gameRef.current.move(promotion ? { from, to, promotion } : { from, to });
      if (applied.captured) chessCapture();
      else chessMove();
      setSelected(null);
      setPendingPromo(null);
      syncState();
    } catch {
      setSelected(null);
      setPendingPromo(null);
    }
  };

  const onSquareClick = (square: Square) => {
    if (!isPlayerTurn || pendingPromo) return;
    const piece = game.get(square);

    if (selected) {
      if (square === selected) {
        setSelected(null);
        return;
      }
      const matchingMoves = legalMovesForSelected.filter((m) => m.to === square);
      if (matchingMoves.length > 0) {
        const isPromo = matchingMoves.some((m) => Boolean(m.promotion));
        if (isPromo) {
          setPendingPromo({ from: selected, to: square });
          return;
        }
        tryMove(selected, square);
        return;
      }
    }

    if (piece && piece.color === playerColor) {
      setSelected(square);
    } else {
      setSelected(null);
    }
  };

  const handleUndo = () => {
    if (thinking || history.length === 0) return;
    clearAiTimer();
    const g = gameRef.current;
    // Undo back to the player's last move (two plies if AI already replied).
    if (g.turn() === playerColor && history.length >= 2) {
      g.undo();
      g.undo();
    } else if (g.turn() !== playerColor && history.length >= 1) {
      g.undo();
    } else {
      return;
    }
    setSelected(null);
    setPendingPromo(null);
    syncState();
  };

  const canUndo =
    !thinking &&
    ((game.turn() === playerColor && history.length >= 2) ||
      (game.turn() !== playerColor && history.length >= 1));

  const displayRanks = playerColor === "w" ? RANKS : [...RANKS].reverse();
  const displayFiles = playerColor === "w" ? FILES : [...FILES].reverse();

  // Pair moves into algebraic turn rows (1. e4 e5).
  const moveRows = useMemo(() => {
    const rows: Array<{ number: number; white: string; black?: string }> = [];
    for (let i = 0; i < history.length; i += 2) {
      const white = history[i]?.san ?? "";
      const black = history[i + 1]?.san;
      rows.push(black ? { number: i / 2 + 1, white, black } : { number: i / 2 + 1, white });
    }
    return rows;
  }, [history]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl gap-5 rounded-2xl border-border bg-card p-5 sm:p-7">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-medium text-ink">
            AUW Chess Club · Play vs Computer
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Your side is chosen randomly each game. Today you are playing{" "}
            <strong className="font-medium text-ink">
              {playerColor === "w" ? "White" : "Black"}
            </strong>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-12">
          {/* Board column */}
          <div className="md:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <p
                role="status"
                aria-live="polite"
                className={cn(
                  "font-medium",
                  game.inCheck() || game.isCheckmate() ? "text-destructive" : "text-ink",
                )}
              >
                {statusText}
              </p>
              <span className="font-mono text-xs text-muted-foreground">
                {playerColor === "w" ? "♔ White" : "♚ Black"} · {history.length} plies
              </span>
            </div>

            <div className="relative mx-auto aspect-square w-full max-w-[28rem] overflow-hidden rounded-xl border border-border shadow-soft">
              <div className="grid h-full w-full grid-cols-8 grid-rows-8" role="grid" aria-label="Chess board">
                {displayRanks.map((rank, rIdx) =>
                  displayFiles.map((file, fIdx) => {
                    const square = `${file}${rank}` as Square;
                    const piece = game.get(square);
                    const isLight = (FILES.indexOf(file) + Number(rank)) % 2 === 1;
                    const isSelected = selected === square;
                    const isLastFrom = lastMove?.from === square;
                    const isLastTo = lastMove?.to === square;
                    const isTarget = legalMovesForSelected.some((m) => m.to === square);
                    const isCheckKing = kingInCheckSquare === square;

                    return (
                      <button
                        key={square}
                        type="button"
                        role="gridcell"
                        aria-label={`${square}${piece ? ` ${piece.color === "w" ? "white" : "black"} ${piece.type}` : ""}`}
                        onClick={() => onSquareClick(square)}
                        className={cn(
                          "relative flex items-center justify-center select-none transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                          isLight ? "bg-background" : "bg-lavender/75",
                          (isLastFrom || isLastTo) &&
                            (isLight ? "bg-sky-soft" : "bg-sky/70"),
                          isSelected && "bg-primary/25",
                          isCheckKing && "bg-destructive/30",
                        )}
                      >
                        {/* Coordinate labels along outer edges */}
                        {fIdx === 0 ? (
                          <span
                            aria-hidden
                            className="pointer-events-none absolute left-1 top-0.5 font-mono text-[10px] text-ink/45"
                          >
                            {rank}
                          </span>
                        ) : null}
                        {rIdx === 7 ? (
                          <span
                            aria-hidden
                            className="pointer-events-none absolute bottom-0.5 right-1 font-mono text-[10px] text-ink/45"
                          >
                            {file}
                          </span>
                        ) : null}

                        {/* Legal destination dot or capture ring */}
                        {isTarget && !piece ? (
                          <span
                            aria-hidden
                            className="pointer-events-none size-3 rounded-full bg-primary/40"
                          />
                        ) : null}
                        {isTarget && piece ? (
                          <span
                            aria-hidden
                            className="pointer-events-none absolute inset-1 rounded-full border-2 border-primary/55"
                          />
                        ) : null}

                        {piece ? (
                          <span
                            aria-hidden
                            className={cn(
                              "text-[clamp(1.6rem,4.6vw,2.6rem)] leading-none",
                              piece.color === "w"
                                ? "text-ink drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]"
                                : "text-primary drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]",
                            )}
                          >
                            {PIECE_GLYPHS[piece.color][piece.type]}
                          </span>
                        ) : null}
                      </button>
                    );
                  }),
                )}
              </div>

              {/* Inline pawn promotion picker */}
              {pendingPromo ? (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-xs">
                  <div className="rounded-xl border border-border bg-card p-4 text-center shadow-lift">
                    <p className="text-sm font-medium text-ink">Promote pawn to</p>
                    <div className="mt-3 flex gap-2">
                      {PROMOTIONS.map((promo) => (
                        <button
                          key={promo}
                          type="button"
                          onClick={() => tryMove(pendingPromo.from, pendingPromo.to, promo)}
                          className="grid size-12 place-items-center rounded-lg border border-border bg-background text-2xl text-ink transition-colors hover:bg-lavender-soft"
                        >
                          {PIECE_GLYPHS[playerColor][promo]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Side panel: controls, captured pieces, move log */}
          <div className="flex flex-col justify-between gap-4 md:col-span-4">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => startNewGame()}
                  className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <Shuffle className="size-4" /> New Game
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!canUndo}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Undo2 className="size-4" /> Undo
                </button>
              </div>

              <div className="rounded-xl border border-border bg-mist/40 p-3 text-xs">
                <p className="font-mono text-muted-foreground">Captured</p>
                <div className="mt-2 space-y-1.5">
                  <p className="flex items-center gap-1.5 text-foreground">
                    <span className="w-12 text-muted-foreground">White</span>
                    <span className="text-base leading-none text-primary">
                      {captured.byWhite.length > 0
                        ? captured.byWhite.map((p) => PIECE_GLYPHS.b[p]).join("")
                        : "—"}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-foreground">
                    <span className="w-12 text-muted-foreground">Black</span>
                    <span className="text-base leading-none text-ink">
                      {captured.byBlack.length > 0
                        ? captured.byBlack.map((p) => PIECE_GLYPHS.w[p]).join("")
                        : "—"}
                    </span>
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-mist/40 p-3">
                <p className="font-mono text-xs text-muted-foreground">Moves</p>
                <div className="mt-2 max-h-44 overflow-y-auto font-mono text-xs tabular-nums text-foreground">
                  {moveRows.length === 0 ? (
                    <p className="text-muted-foreground">
                      {playerColor === "w" ? "Make your opening move." : "Waiting for White…"}
                    </p>
                  ) : (
                    <ol className="space-y-1">
                      {moveRows.map((row) => (
                        <li key={row.number} className="grid grid-cols-[2rem_1fr_1fr] gap-1">
                          <span className="text-muted-foreground">{row.number}.</span>
                          <span>{row.white}</span>
                          <span>{row.black ?? ""}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>

            {game.isGameOver() ? (
              <button
                type="button"
                onClick={() => startNewGame()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-lavender-soft px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-lavender"
              >
                <RotateCcw className="size-4" /> Play Again (Random Side)
              </button>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
