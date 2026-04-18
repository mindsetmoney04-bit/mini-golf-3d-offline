import { useCallback, useRef } from "react";
import { useGameStore } from "../../hooks/useGameStore";

export function TouchControls() {
  const dispatch = useGameStore((s) => s.dispatch);
  const phase = useGameStore((s) => s.phase);
  const chargingRef = useRef(false);
  const chargeStartRef = useRef(0);
  const chargeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleAimLeft = useCallback(() => {
    if (phase !== "aiming") return;
    dispatch({
      type: "SET_AIM",
      angle: useGameStore.getState().aimAngle - 0.1,
    });
  }, [phase, dispatch]);

  const handleAimRight = useCallback(() => {
    if (phase !== "aiming") return;
    dispatch({
      type: "SET_AIM",
      angle: useGameStore.getState().aimAngle + 0.1,
    });
  }, [phase, dispatch]);

  const handleChargeStart = useCallback(() => {
    if (phase !== "aiming") return;
    dispatch({ type: "START_CHARGING" });
    chargingRef.current = true;
    chargeStartRef.current = performance.now();

    chargeTimerRef.current = setInterval(() => {
      if (!chargingRef.current) return;
      const elapsed = (performance.now() - chargeStartRef.current) / 1000;
      const newPower = Math.min(1, elapsed / 2.0);
      dispatch({ type: "SET_POWER", power: newPower });
    }, 50);
  }, [phase, dispatch]);

  const handleShoot = useCallback(() => {
    if (phase !== "charging") return;
    if (chargeTimerRef.current) {
      clearInterval(chargeTimerRef.current);
      chargeTimerRef.current = null;
    }
    chargingRef.current = false;
    dispatch({ type: "SHOOT" });
  }, [phase, dispatch]);

  if (phase !== "aiming" && phase !== "charging") return null;

  const btnBase =
    "pointer-events-auto select-none border border-border bg-card/80 backdrop-blur-sm text-foreground active:bg-card flex items-center justify-center transition-colors";

  return (
    <div className="absolute bottom-6 inset-x-0 flex items-center justify-between px-6 pointer-events-none md:hidden">
      {/* Aim buttons */}
      <div className="flex gap-3">
        <button
          type="button"
          data-ocid="touch.aim_left_button"
          className={`${btnBase} w-14 h-14 text-xl`}
          onClick={handleAimLeft}
          aria-label="Aim left"
        >
          ◀
        </button>
        <button
          type="button"
          data-ocid="touch.aim_right_button"
          className={`${btnBase} w-14 h-14 text-xl`}
          onClick={handleAimRight}
          aria-label="Aim right"
        >
          ▶
        </button>
      </div>

      {/* Shoot button */}
      <button
        type="button"
        data-ocid="touch.shoot_button"
        className={`font-display ${btnBase} border-primary bg-primary/20 text-primary active:bg-primary/40 w-20 h-14 text-xs font-bold uppercase tracking-widest`}
        onPointerDown={handleChargeStart}
        onPointerUp={handleShoot}
        onPointerLeave={handleShoot}
        aria-label={
          phase === "charging" ? "Release to shoot" : "Hold to charge"
        }
      >
        {phase === "charging" ? "Release" : "Charge"}
      </button>
    </div>
  );
}
