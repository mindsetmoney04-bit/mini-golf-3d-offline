import { useGameStore } from "../../hooks/useGameStore";

const SEGMENT_COUNT = 20;
const SEGMENTS = Array.from({ length: SEGMENT_COUNT }, (_, i) => ({
  id: `power-seg-${i + 1}`,
  threshold: (i + 1) / SEGMENT_COUNT,
}));

function segmentClass(
  filled: boolean,
  isHigh: boolean,
  isMid: boolean,
): string {
  if (!filled) return "bg-muted/40";
  if (isHigh) return "bg-destructive";
  if (isMid) return "bg-chart-3";
  return "bg-primary";
}

export function PowerMeter() {
  const phase = useGameStore((s) => s.phase);
  const power = useGameStore((s) => s.power);

  if (phase !== "charging") return null;

  const pct = Math.round(power * 100);

  return (
    <div
      className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none select-none"
      data-ocid="power_meter"
      style={{ width: "340px" }}
    >
      <div className="border border-border bg-card/90 backdrop-blur-sm px-4 py-3">
        {/* Labels */}
        <div className="flex justify-between mb-2">
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
            MIN
          </span>
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-muted-foreground">
            MAX
          </span>
        </div>

        {/* Segmented bar */}
        <div className="flex gap-[2px]">
          {SEGMENTS.map(({ id, threshold }) => {
            const filled = threshold <= power;
            const isHigh = threshold > 0.75;
            const isMid = threshold > 0.4 && threshold <= 0.75;
            return (
              <div
                key={id}
                className={`flex-1 h-5 transition-colors duration-[50ms] ${segmentClass(filled, isHigh, isMid)}`}
              />
            );
          })}
        </div>

        {/* Percentage */}
        <div className="text-center mt-2">
          <span className="font-mono text-xs font-bold text-foreground">
            {pct}%
          </span>
        </div>
      </div>
    </div>
  );
}
