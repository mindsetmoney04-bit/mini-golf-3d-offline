import { Physics } from "@react-three/cannon";
import { Stars } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import type { PerspectiveCamera } from "three";
import { useGameStore } from "../../hooks/useGameStore";
import type { HoleConfig } from "../../types";
import { GolfBall } from "./GolfBall";
import { GolfCourse } from "./GolfCourse";

// Camera that follows ball and uses hole config offset
function GameCamera({ holeConfig }: { holeConfig: HoleConfig }) {
  const { camera } = useThree();
  const ballPos = useGameStore((s) => s.ballPosition);
  const phase = useGameStore((s) => s.phase);
  const targetRef = useRef(new THREE.Vector3());

  useEffect(() => {
    const perspCamera = camera as PerspectiveCamera;
    if ("fov" in perspCamera) {
      perspCamera.fov = 60;
      perspCamera.updateProjectionMatrix();
    }
  }, [camera]);

  useFrame(() => {
    if (phase === "aiming" || phase === "charging" || phase === "rolling") {
      // Smoothly follow ball
      const offset = holeConfig.cameraOffset;
      const desiredPos = new THREE.Vector3(
        ballPos.x + offset.x,
        ballPos.y + offset.y,
        ballPos.z + offset.z,
      );
      camera.position.lerp(desiredPos, 0.05);
      targetRef.current.lerp(
        new THREE.Vector3(ballPos.x, ballPos.y, ballPos.z),
        0.08,
      );
      camera.lookAt(targetRef.current);
    }
  });

  return null;
}

// Input handler — no-op; Space handling is owned by KeyboardTracker outside the Canvas.
function InputHandler() {
  return null;
}

// Key state tracker component rendered outside canvas
export function KeyboardTracker() {
  const dispatch = useGameStore((s) => s.dispatch);

  useEffect(() => {
    const aimSpeed = 0.04;
    let animFrame: number;
    const keysDown = new Set<string>();

    const loop = () => {
      const phase = useGameStore.getState().phase;
      if (phase === "aiming") {
        if (keysDown.has("ArrowLeft") || keysDown.has("KeyA")) {
          const newAngle = useGameStore.getState().aimAngle - aimSpeed;
          dispatch({ type: "SET_AIM", angle: newAngle });
        }
        if (keysDown.has("ArrowRight") || keysDown.has("KeyD")) {
          const newAngle = useGameStore.getState().aimAngle + aimSpeed;
          dispatch({ type: "SET_AIM", angle: newAngle });
        }
      }
      animFrame = requestAnimationFrame(loop);
    };

    const onDown = (e: KeyboardEvent) => {
      keysDown.add(e.code);
      const phase = useGameStore.getState().phase;

      if (e.code === "Space") {
        e.preventDefault();
        if (phase === "aiming") {
          dispatch({ type: "START_CHARGING" });
        } else if (phase === "charging") {
          dispatch({ type: "SHOOT" });
        }
      }
    };

    const onUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    animFrame = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      cancelAnimationFrame(animFrame);
    };
  }, [dispatch]);

  return null;
}

// Power charge animation
function PowerCharge() {
  const dispatch = useGameStore((s) => s.dispatch);
  const phase = useGameStore((s) => s.phase);
  const startTimeRef = useRef(0);

  useEffect(() => {
    if (phase === "charging") {
      startTimeRef.current = performance.now();
    }
  }, [phase]);

  useFrame(() => {
    if (phase !== "charging") return;
    const elapsed = (performance.now() - startTimeRef.current) / 1000;
    const newPower = Math.min(1, elapsed / 2.0);
    dispatch({ type: "SET_POWER", power: newPower });
  });

  return null;
}

export function GolfCanvas() {
  const holeConfig = useGameStore((s) => s.getCurrentHoleConfig());

  return (
    <Canvas
      shadows
      gl={{ antialias: true }}
      camera={{ position: [0, 5, 10], fov: 60, near: 0.1, far: 200 }}
      style={{ width: "100%", height: "100%" }}
    >
      <Suspense fallback={null}>
        <color attach="background" args={["#1a1c1e"]} />
        <fog attach="fog" args={["#1a1c1e", 25, 60]} />
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight position={[0, 8, 0]} intensity={0.5} color="#88ffaa" />

        <Stars
          radius={80}
          depth={40}
          count={2000}
          factor={4}
          saturation={0}
          fade
        />

        <Physics gravity={[0, -15, 0]} broadphase="SAP">
          <GolfCourse holeConfig={holeConfig} />
          <GolfBall />
        </Physics>

        <GameCamera holeConfig={holeConfig} />
        <InputHandler />
        <PowerCharge />
      </Suspense>
    </Canvas>
  );
}
