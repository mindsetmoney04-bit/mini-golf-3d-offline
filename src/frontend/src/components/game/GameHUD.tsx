import { HOLES } from "../../hooks/courseData";
import { useGameStore } from "../../hooks/useGameStore";

export function GameHUD() {
  const phase = useGameStore((s) => s.phase);
  const currentHole = useGameStore((s) => s.currentHole);
  const strokes = useGameStore((s) => s.strokes);
  const totalScore = useGameStore((s) => s.totalScore);
  const dispatch = useGameStore((s) => s.dispatch);

  const hole = HOLES[currentHole];
  if (!hole) return null;

  const phaseLabel: Record<string, string> = {
    aiming: "← → to aim  |  SPACE to charge",
    charging: "SPACE to release",
    rolling: "Ball rolling...",
  };

  const hint = phaseLabel[phase] ?? "";
  const scoreDiff = strokes - hole.par;
  const scoreLabel =
    strokes === 0
      ? "--"
      : scoreDiff < 0
        ? `${scoreDiff}`
        : scoreDiff === 0
          ? "E"
          : `+${scoreDiff}`;

  return (
    <div className="absolute inset-0 pointer-events-none select-none">
      {/* Top bar — hole name */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-none">
          <span className="font-display text-xs tracking-[0.25em] uppercase text-muted-foreground">
            Hole {hole.id} of {HOLES.length}
          </span>
          <h2 className="font-display text-lg font-bold uppercase tracking-widest text-foreground leading-none">
            {hole.name}
          </h2>
        </div>

        {/* Restart button — top right */}
        <button
          type="button"
          data-ocid="hud.restart_button"
          className="pointer-events-auto border border-border px-3 py-1.5 text-xs font-mono uppercase tracking-widest text-muted-foreground hover:border-primary hover:text-primary transition-colors"
          onClick={() => dispatch({ type: "RESET_GAME" })}
        >
          ↩ Quit
        </button>
      </div>

      {/* Score panel — top right */}
      <div
        className="absolute top-14 right-4 border border-border bg-card/90 backdrop-blur-sm"
        data-ocid="hud.score_panel"
        style={{ minWidth: "160px" }}
      >
        <div className="px-4 py-2 border-b border-border">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
            Score
          </div>
          <div
            className="font-mono text-5xl font-bold text-foreground leading-none py-1"
            data-ocid="hud.score_value"
          >
            {scoreLabel}
          </div>
        </div>
        <div className="px-4 py-2 flex items-center justify-between border-b border-border">
          <span className="font-display text-xs tracking-widest uppercase text-muted-foreground">
            Strokes
          </span>
          <span
            className="font-mono text-xl font-bold border border-primary px-2 py-0.5 text-primary"
            data-ocid="hud.strokes_value"
          >
            {strokes}
          </span>
        </div>
        <div className="px-4 py-2 flex items-center justify-between">
          <span className="font-display text-xs tracking-widest uppercase text-muted-foreground">
            Par
          </span>
          <span
            className="font-mono text-xl font-bold text-foreground"
            data-ocid="hud.par_value"
          >
            {hole.par}
          </span>
        </div>
      </div>

      {/* Total score — bottom left */}
      {currentHole > 0 && (
        <div className="absolute bottom-20 left-4 border border-border bg-card/80 backdrop-blur-sm px-3 py-1.5">
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground mr-2">
            Total
          </span>
          <span
            className={`font-mono text-sm font-bold ${totalScore < 0 ? "text-primary" : totalScore > 0 ? "text-destructive-foreground" : "text-foreground"}`}
            data-ocid="hud.total_score"
          >
            {totalScore > 0
              ? `+${totalScore}`
              : totalScore === 0
                ? "E"
                : totalScore}
          </span>
        </div>
      )}

      {/* Phase hint — bottom center */}
      {hint && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2">
          <p
            className="font-mono text-xs tracking-[0.2em] uppercase text-muted-foreground border border-border bg-card/80 backdrop-blur-sm px-4 py-1.5"
            data-ocid="hud.phase_hint"
          >
            {hint}
          </p>
        </div>
      )}
    </div>
  );
}
