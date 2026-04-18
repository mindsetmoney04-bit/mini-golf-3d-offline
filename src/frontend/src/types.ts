// Core game types for the 3D mini-golf game

export type GamePhase =
  | "menu"
  | "aiming"
  | "charging"
  | "rolling"
  | "hole_complete"
  | "game_complete";

export interface Vector3Like {
  x: number;
  y: number;
  z: number;
}

export interface Shot {
  strokeNumber: number;
  power: number; // 0-1
  directionAngle: number; // radians
  startPosition: Vector3Like;
}

export interface HoleConfig {
  id: number;
  name: string;
  par: number;
  ballStart: Vector3Like;
  holePosition: Vector3Like;
  segments: CourseSegment[];
  obstacles: ObstacleConfig[];
  cameraOffset: Vector3Like;
}

export type SegmentShape = "straight" | "curve_left" | "curve_right" | "wide";

export interface CourseSegment {
  id: string;
  position: Vector3Like;
  rotation: Vector3Like;
  size: [width: number, height: number, depth: number];
  shape: SegmentShape;
}

export type ObstacleType = "windmill" | "wall" | "bumper" | "ramp";

export interface ObstacleConfig {
  id: string;
  type: ObstacleType;
  position: Vector3Like;
  rotation: Vector3Like;
  scale?: Vector3Like;
}

export interface HoleResult {
  holeId: number;
  strokes: number;
  par: number;
  score: number; // strokes - par
}

export interface GameState {
  phase: GamePhase;
  currentHole: number;
  totalHoles: number;
  strokes: number;
  maxStrokes: number;
  power: number; // 0-1, used during charging phase
  aimAngle: number; // radians, horizontal aim direction
  ballPosition: Vector3Like;
  holeResults: HoleResult[];
  totalScore: number; // cumulative strokes - par
}

export type GameAction =
  | { type: "START_GAME" }
  | { type: "START_AIMING" }
  | { type: "START_CHARGING" }
  | { type: "SET_AIM"; angle: number }
  | { type: "SET_POWER"; power: number }
  | { type: "SHOOT" }
  | { type: "BALL_STOPPED"; position: Vector3Like }
  | { type: "HOLE_COMPLETE" }
  | { type: "NEXT_HOLE" }
  | { type: "RESET_GAME" }
  | { type: "UPDATE_BALL_POSITION"; position: Vector3Like };
