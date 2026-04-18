import { HOLES } from "../../hooks/courseData";
import { useGameStore } from "../../hooks/useGameStore";

function scoreBadge(diff: number) {
  if (diff <= -2)
    return { label: "Eagle", color: "text-primary border-primary" };
  if (diff === -1)
    return { label: "Birdie", color: "text-primary border-primary/60" };
  if (diff === 0)
    return { label: "Par", color: "text-foreground border-border" };
  if (diff === 1)
    return { label: "Bogey", color: "text-muted-foreground border-border" };
  return {
    label: `+${diff}`,
    color: "text-destructive-foreground border-destructive/40",
  };
}

export function GameCompleteOverlay() {
  const phase = useGameStore((s) => s.phase);
  const holeResults = useGameStore((s) => s.holeResults);
  const totalScore = useGameStore((s) => s.totalScore);
  const dispatch = useGameStore((s) => s.dispatch);

  if (phase !== "game_complete") return null;

  const totalStrokes = holeResults.reduce((s, r) => s + r.strokes, 0);
  const totalPar = holeResults.reduce((s, r) => s + r.par, 0);

  const overallRating =
    totalScore <= -3
      ? "Outstanding!"
      : totalScore <= 0
        ? "Great Round!"
        : totalScore <= 3
          ? "Decent Game"
          : "Keep Practicing";

  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-background/90 backdrop-blur-sm overflow-auto py-8"
      data-ocid="game_complete.dialog"
    >
      <div className="border border-border bg-card w-full max-w-sm mx-4">
        {/* Header */}
        <div className="border-b border-border px-6 py-5 text-center">
          <div className="font-mono text-xs tracking-[0.4em] uppercase text-muted-foreground mb-1">
            Round Complete
          </div>
          <h2 className="font-display text-2xl font-bold uppercase tracking-wider text-foreground">
            {overallRating}
          </h2>
        </div>

        {/* Total score */}
        <div className="flex border-b border-border">
          <div className="flex-1 px-4 py-4 text-center border-r border-border">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-1">
              Total
            </div>
            <div
              className={`font-mono text-3xl font-bold ${totalScore < 0 ? "text-primary" : totalScore > 0 ? "text-destructive-foreground" : "text-foreground"}`}
            >
              {totalScore > 0
                ? `+${totalScore}`
                : totalScore === 0
                  ? "E"
                  : totalScore}
            </div>
          </div>
          <div className="flex-1 px-4 py-4 text-center border-r border-border">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-1">
              Strokes
            </div>
            <div className="font-mono text-3xl font-bold text-foreground">
              {totalStrokes}
            </div>
          </div>
          <div className="flex-1 px-4 py-4 text-center">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-1">
              Par
            </div>
            <div className="font-mono text-3xl font-bold text-foreground">
              {totalPar}
            </div>
          </div>
        </div>

        {/* Hole-by-hole */}
        <div className="border-b border-border">
          <div className="flex px-4 py-2 border-b border-border">
            <span className="font-mono flex-1 text-[10px] tracking-widest uppercase text-muted-foreground">
              Hole
            </span>
            <span className="font-mono w-16 text-right text-[10px] tracking-widest uppercase text-muted-foreground">
              Par
            </span>
            <span className="font-mono w-16 text-right text-[10px] tracking-widest uppercase text-muted-foreground">
              Shots
            </span>
            <span className="font-mono w-20 text-right text-[10px] tracking-widest uppercase text-muted-foreground">
              Score
            </span>
          </div>
          {holeResults.map((r, i) => {
            const hole = HOLES[i];
            const badge = scoreBadge(r.score);
            return (
              <div
                key={r.holeId}
                className="flex items-center px-4 py-2 border-b border-border/50"
                data-ocid={`scorecard.item.${i + 1}`}
              >
                <span className="font-display flex-1 text-sm text-foreground">
                  {hole?.name ?? `Hole ${r.holeId}`}
                </span>
                <span className="font-mono w-16 text-right text-sm text-muted-foreground">
                  {r.par}
                </span>
                <span className="font-mono w-16 text-right text-sm text-foreground">
                  {r.strokes}
                </span>
                <span
                  className={`font-mono w-20 text-right text-xs border px-1 ${badge.color}`}
                >
                  {badge.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Play again */}
        <div className="px-6 py-4">
          <button
            type="button"
            data-ocid="game_complete.play_again_button"
            className="font-display w-full border border-primary bg-primary text-primary-foreground py-3 text-sm font-bold uppercase tracking-widest hover:bg-primary/80 transition-colors"
            onClick={() => dispatch({ type: "RESET_GAME" })}
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
