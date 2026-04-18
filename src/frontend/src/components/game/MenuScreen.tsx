import { useGameStore } from "../../hooks/useGameStore";

export function MenuScreen() {
  const dispatch = useGameStore((s) => s.dispatch);

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm"
      data-ocid="menu.screen"
    >
      {/* Logo / Title */}
      <div className="text-center mb-10">
        <div className="font-mono text-[11px] tracking-[0.5em] uppercase text-primary mb-2">
          ⛳ Mini Golf 3D
        </div>
        <h1 className="font-display text-6xl font-bold uppercase tracking-[0.08em] text-foreground leading-none">
          Putt
          <br />
          <span className="text-primary">Perfect</span>
        </h1>
        <p className="font-mono mt-4 text-sm text-muted-foreground tracking-widest uppercase">
          8 Holes · Offline Play
        </p>
      </div>

      {/* Controls */}
      <div className="border border-border bg-card mb-10 w-72">
        <div className="px-5 py-3 border-b border-border">
          <span className="font-display text-[10px] tracking-[0.4em] uppercase text-muted-foreground">
            Controls
          </span>
        </div>
        <div className="px-5 py-3 space-y-2">
          {[
            ["← / →", "Aim direction"],
            ["SPACE (hold)", "Charge power"],
            ["SPACE (release)", "Shoot"],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between">
              <code className="font-mono text-xs text-primary border border-primary/40 px-2 py-0.5">
                {key}
              </code>
              <span className="font-display text-xs text-muted-foreground">
                {desc}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button
        type="button"
        data-ocid="menu.start_button"
        className="font-display border border-primary bg-primary text-primary-foreground px-10 py-4 text-sm font-bold uppercase tracking-[0.2em] hover:bg-primary/80 transition-colors"
        onClick={() => dispatch({ type: "START_GAME" })}
      >
        Start Round →
      </button>

      {/* Footer */}
      <p className="font-mono absolute bottom-4 text-[10px] tracking-widest uppercase text-muted-foreground/50">
        © {new Date().getFullYear()} ·{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-muted-foreground transition-colors"
        >
          Built with caffeine.ai
        </a>
      </p>
    </div>
  );
}
