import { create } from "zustand";
import type { GameAction, GameState, HoleResult, Vector3Like } from "../types";
import { HOLES } from "./courseData";

const initialGameState: GameState = {
  phase: "menu",
  currentHole: 0,
  totalHoles: HOLES.length,
  strokes: 0,
  maxStrokes: 10,
  power: 0,
  aimAngle: 0,
  ballPosition: HOLES[0].ballStart,
  holeResults: [],
  totalScore: 0,
};

interface GameStore extends GameState {
  dispatch: (action: GameAction) => void;
  getCurrentHoleConfig: () => (typeof HOLES)[0];
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialGameState,

  getCurrentHoleConfig: () => HOLES[get().currentHole] ?? HOLES[0],

  dispatch: (action: GameAction) => {
    const state = get();

    switch (action.type) {
      case "START_GAME":
        set({
          ...initialGameState,
          phase: "aiming",
          ballPosition: HOLES[0].ballStart,
        });
        break;

      case "RESET_GAME":
        set({
          ...initialGameState,
          ballPosition: HOLES[0].ballStart,
        });
        break;

      case "START_AIMING":
        if (state.phase === "rolling" || state.phase === "menu") return;
        set({ phase: "aiming" });
        break;

      case "START_CHARGING":
        if (state.phase !== "aiming") return;
        set({ phase: "charging", power: 0 });
        break;

      case "SET_AIM":
        set({ aimAngle: action.angle });
        break;

      case "SET_POWER":
        set({ power: Math.max(0, Math.min(1, action.power)) });
        break;

      case "SHOOT":
        if (state.phase !== "charging") return;
        set({ phase: "rolling", strokes: state.strokes + 1, power: 0 });
        break;

      case "UPDATE_BALL_POSITION":
        set({ ballPosition: action.position });
        break;

      case "BALL_STOPPED": {
        set({ ballPosition: action.position });
        const maxReached = state.strokes >= state.maxStrokes;
        if (maxReached) {
          get().dispatch({ type: "HOLE_COMPLETE" });
        } else {
          set({ phase: "aiming" });
        }
        break;
      }

      case "HOLE_COMPLETE": {
        const hole = HOLES[state.currentHole];
        const result: HoleResult = {
          holeId: hole.id,
          strokes: state.strokes,
          par: hole.par,
          score: state.strokes - hole.par,
        };
        const newResults = [...state.holeResults, result];
        const totalScore = newResults.reduce((sum, r) => sum + r.score, 0);
        set({ phase: "hole_complete", holeResults: newResults, totalScore });
        break;
      }

      case "NEXT_HOLE": {
        const nextHoleIndex = state.currentHole + 1;
        if (nextHoleIndex >= HOLES.length) {
          set({ phase: "game_complete" });
        } else {
          set({
            phase: "aiming",
            currentHole: nextHoleIndex,
            strokes: 0,
            power: 0,
            aimAngle: 0,
            ballPosition: HOLES[nextHoleIndex].ballStart,
          });
        }
        break;
      }
    }
  },
}));
