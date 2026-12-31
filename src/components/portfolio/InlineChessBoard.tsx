import { Chess, type Color, type Move, type PieceSymbol, type Square } from "chess.js";
import { RotateCcw, Shuffle, Undo2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getCapturedPieces,
  pickComputerMove,
  PIECE_GLYPHS,
  readAndFlipChessSide,
} from "@/lib/chessAi";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;
const PROMOTIONS: PieceSymbol[] = ["q", "r", "b", "n"];

type PendingPromotion = { from: Square; to: Square };

export function InlineChessBoard() {
  const { chessMove, chessCapture } = useSound();
  const gameRef = useRef<Chess>(new Chess());
  const aiTimer = useRef<number>(0);
  const flippedRef = useRef(false);

  // Start as White during SSR to avoid hydration mismatch, then flip once on mount per page refresh.
  const [playerColor, setPlayerColor] = useState<Color>("w");
  const [ready, setReady] = useState(false);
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

  // Alternate side (White <-> Black) once on every full page refresh.
  useEffect(() => {
    if (flippedRef.current) return;
    flippedRef.current = true;
    const assigned = readAndFlipChessSide();
    setPlayerColor(assigned);
    setReady(true);
    return clearAiTimer;
  }, [clearAiTimer]);

  const startNewGame = useCallback(
    (side?: Color) => {
      clearAiTimer();
      const nextSide: Color = side ?? (playerColor === "w" ? "b" : "w");
      gameRef.current = new Chess();
      setPlayerColor(nextSide);
      setSelected(null);
      setPendingPromo(null);
      setThinking(false);
      syncState();
    },
    [clearAiTimer, playerColor, syncState],
  );

  // Computer takes its turn automatically when it's not the player's turn.
  useEffect(() => {
    if (!ready) return;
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
  }, [chessCapture, chessMove, clearAiTimer, fen, playerColor, ready, syncState]);

  const game = useMemo(() => new Chess(fen), [fen]);
  const lastMove = history[history.length - 1] ?? null;
  const captured = useMemo(() => getCapturedPieces(history), [history]);
  const legalMovesForSelected = useMemo(() => {
    if (!selected) return [];
    return game.moves({ square: selected, verbose: true });
  }, [game, selected]);

  const isPlayerTurn = ready && !game.isGameOver() && !thinking && game.turn() === playerColor;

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

  const sideName = playerColor === "w" ? "White" : "Black";
  const statusText = useMemo(() => {
    if (game.isCheckmate()) {
      const winner = game.turn() === "w" ? "Black" : "White";
      return game.turn() === playerColor
        ? `Checkmate · Computer (${winner}) wins`
        : `Checkmate · You (${winner}) win!`;
    }
    if (game.isStalemate()) return "Stalemate · Draw";
    if (game.isDraw()) return "Draw";
    if (history.length === 0) {
      return playerColor === "w"
        ? "Start to play · Make your opening move"
        : "Start to play · Computer opens first";
    }
    if (thinking) return "Computer is thinking…";
    if (game.inCheck()) return "Check! Your turn";
    return game.turn() === playerColor ? `Your turn (${sideName})` : "Computer's turn";
  }, [game, history.length, playerColor, sideName, thinking]);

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

  return (
    <div
      data-no-mitzu="true"
      className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-lavender-soft/45 p-4 sm:p-5"
    >
      {/* Start-to-play / live turn indicator */}
      <div className="flex w-full max-w-[23.5rem] flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-lg border border-primary/20 bg-background px-3 py-1.5 text-xs font-medium text-ink shadow-xs">
          <span
            aria-hidden
            className={cn(
              "size-2 rounded-full",
              game.isCheckmate() || game.inCheck()
                ? "bg-destructive"
                : thinking
                  ? "animate-pulse bg-plum"
                  : "animate-pulse bg-primary",
            )}
          />
          <span role="status" aria-live="polite">
            {statusText}
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          {playerColor === "w" ? "♔ White" : "♚ Black"} · swaps on refresh
        </span>
      </div>

      {/* Medium interactive chess board */}
      <div className="relative aspect-square w-full max-w-[23.5rem] overflow-hidden rounded-xl border border-primary/20 bg-background shadow-soft">
        <div
          className="grid h-full w-full grid-cols-8 grid-rows-8"
          role="grid"
          aria-label="Playable chess board against computer"
        >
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
                    "relative flex select-none items-center justify-center transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                    isLight ? "bg-background" : "bg-lavender/75",
                    (isLastFrom || isLastTo) && (isLight ? "bg-sky-soft" : "bg-sky/70"),
                    isSelected && "bg-primary/25",
                    isCheckKing && "bg-destructive/30",
                  )}
                >
                  {fIdx === 0 ? (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute left-0.5 top-0.5 font-mono text-[9px] leading-none text-ink/45"
                    >
                      {rank}
                    </span>
                  ) : null}
                  {rIdx === 7 ? (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute bottom-0.5 right-0.5 font-mono text-[9px] leading-none text-ink/45"
                    >
                      {file}
                    </span>
                  ) : null}

                  {isTarget && !piece ? (
                    <span
                      aria-hidden
                      className="pointer-events-none size-2.5 rounded-full bg-primary/45"
                    />
                  ) : null}
                  {isTarget && piece ? (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0.5 rounded-full border-2 border-primary/55"
                    />
                  ) : null}

                  {piece ? (
                    <span
                      aria-hidden
                      className={cn(
                        "text-[clamp(1.35rem,4vw,2.15rem)] leading-none",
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
          <div className="absolute inset-0 flex items-center justify-center bg-background/85 backdrop-blur-xs">
            <div className="rounded-xl border border-border bg-card p-3.5 text-center shadow-lift">
              <p className="text-xs font-medium text-ink">Promote pawn to</p>
              <div className="mt-2.5 flex gap-2">
                {PROMOTIONS.map((promo) => (
                  <button
                    key={promo}
                    type="button"
                    onClick={() => tryMove(pendingPromo.from, pendingPromo.to, promo)}
                    className="grid size-10 place-items-center rounded-lg border border-border bg-background text-xl text-ink transition-colors hover:bg-lavender-soft"
                  >
                    {PIECE_GLYPHS[playerColor][promo]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Compact controls & captured pieces */}
      <div className="flex w-full max-w-[23.5rem] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => startNewGame()}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            {game.isGameOver() ? (
              <>
                <RotateCcw className="size-3.5" /> Play Again
              </>
            ) : (
              <>
                <Shuffle className="size-3.5" /> New Game · Swap Side
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Undo2 className="size-3.5" /> Undo
          </button>
        </div>

        {(captured.byWhite.length > 0 || captured.byBlack.length > 0) ? (
          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            {captured.byWhite.length > 0 ? (
              <span title="Captured by White" className="text-primary">
                {captured.byWhite.map((p) => PIECE_GLYPHS.b[p]).join("")}
              </span>
            ) : null}
            {captured.byBlack.length > 0 ? (
              <span title="Captured by Black" className="text-ink">
                {captured.byBlack.map((p) => PIECE_GLYPHS.w[p]).join("")}
              </span>
            ) : null}
          </div>
        ) : (
          <span className="font-mono text-[11px] text-muted-foreground">
            vs computer
          </span>
        )}
      </div>
    </div>
  );
}
