import { HOLES } from "../../hooks/courseData";
import { useGameStore } from "../../hooks/useGameStore";

function scoreLabel(diff: number): string {
  if (diff <= -2) return "Eagle!";
  if (diff === -1) return "Birdie!";
  if (diff === 0) return "Par";
  if (diff === 1) return "Bogey";
  if (diff === 2) return "Double Bogey";
  return `+${diff}`;
}

function scoreColor(diff: number): string {
  if (diff < 0) return "text-primary";
  if (diff === 0) return "text-foreground";
  return "text-destructive-foreground";
}

export function HoleCompleteOverlay() {
  const phase = useGameStore((s) => s.phase);
  const currentHole = useGameStore((s) => s.currentHole);
  const strokes = useGameStore((s) => s.strokes);
  const dispatch = useGameStore((s) => s.dispatch);
  const holeResults = useGameStore((s) => s.holeResults);

  if (phase !== "hole_complete") return null;

  const hole = HOLES[currentHole];
  const lastResult = holeResults[holeResults.length - 1];
  const diff = lastResult?.score ?? 0;
  const isLastHole = currentHole >= HOLES.length - 1;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm"
      data-ocid="hole_complete.dialog"
    >
      <div
        className="border border-border bg-card p-8 text-center"
        style={{ minWidth: "300px" }}
      >
        <div className="font-mono text-xs tracking-[0.4em] uppercase text-muted-foreground mb-1">
          Hole {hole.id} Complete
        </div>
        <h2 className="font-display text-2xl font-bold uppercase tracking-wider text-foreground mb-6">
          {hole.name}
        </h2>

        {/* Score breakdown */}
        <div className="border border-border mb-6">
          <div className="flex justify-between px-4 py-2 border-b border-border">
            <span className="font-display text-xs uppercase tracking-widest text-muted-foreground">
              Strokes
            </span>
            <span className="font-mono text-lg font-bold">{strokes}</span>
          </div>
          <div className="flex justify-between px-4 py-2 border-b border-border">
            <span className="font-display text-xs uppercase tracking-widest text-muted-foreground">
              Par
            </span>
            <span className="font-mono text-lg font-bold">{hole.par}</span>
          </div>
          <div className="flex justify-between px-4 py-3">
            <span className="font-display text-xs uppercase tracking-widest text-muted-foreground">
              Result
            </span>
            <span className={`font-mono text-xl font-bold ${scoreColor(diff)}`}>
              {scoreLabel(diff)}
            </span>
          </div>
        </div>

        <button
          type="button"
          data-ocid="hole_complete.next_button"
          className="font-display w-full border border-primary bg-primary text-primary-foreground py-3 px-6 text-sm font-bold uppercase tracking-widest hover:bg-primary/80 transition-colors"
          onClick={() => dispatch({ type: "NEXT_HOLE" })}
        >
          {isLastHole ? "View Final Score" : "Next Hole →"}
        </button>
      </div>
    </div>
  );
}
