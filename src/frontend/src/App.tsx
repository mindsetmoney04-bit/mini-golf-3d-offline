import { GameCompleteOverlay } from "./components/game/GameComplete";
import { GameHUD } from "./components/game/GameHUD";
import { GolfCanvas, KeyboardTracker } from "./components/game/GolfCanvas";
import { HoleCompleteOverlay } from "./components/game/HoleComplete";
import { MenuScreen } from "./components/game/MenuScreen";
import { PowerMeter } from "./components/game/PowerMeter";
import { TouchControls } from "./components/game/TouchControls";
import { useGameStore } from "./hooks/useGameStore";

export default function App() {
  const phase = useGameStore((s) => s.phase);
  const showCanvas = phase !== "menu";

  return (
    <div
      className="fixed inset-0 bg-background overflow-hidden"
      data-ocid="app.root"
    >
      {/* 3D Canvas — always mounted but hidden during menu for faster start */}
      <div
        className="absolute inset-0"
        style={{
          opacity: showCanvas ? 1 : 0,
          pointerEvents: showCanvas ? "auto" : "none",
        }}
      >
        <GolfCanvas />
      </div>

      {/* HUD overlays — only during active play */}
      {showCanvas && phase !== "hole_complete" && phase !== "game_complete" && (
        <GameHUD />
      )}

      {/* Power meter */}
      {showCanvas && <PowerMeter />}

      {/* Touch controls for mobile */}
      {showCanvas && phase !== "hole_complete" && phase !== "game_complete" && (
        <TouchControls />
      )}

      {/* Keyboard tracker (outside canvas) */}
      <KeyboardTracker />

      {/* Overlay screens */}
      {phase === "menu" && <MenuScreen />}
      <HoleCompleteOverlay />
      <GameCompleteOverlay />
    </div>
  );
}
