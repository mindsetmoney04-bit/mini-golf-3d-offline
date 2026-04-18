import { useSphere } from "@react-three/cannon";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type * as THREE from "three";
import { useGameStore } from "../../hooks/useGameStore";

const BALL_RADIUS = 0.12;
const STOP_THRESHOLD = 0.08;
const STOP_FRAMES = 30;

export function GolfBall() {
  const dispatch = useGameStore((s) => s.dispatch);
  const phase = useGameStore((s) => s.phase);
  const power = useGameStore((s) => s.power);
  const aimAngle = useGameStore((s) => s.aimAngle);
  const ballPosition = useGameStore((s) => s.ballPosition);

  const stoppedFramesRef = useRef(0);
  const hasShotRef = useRef(false);
  const prevPhaseRef = useRef(phase);

  const [ref, api] = useSphere<THREE.Mesh>(() => ({
    mass: 1,
    position: [ballPosition.x, ballPosition.y, ballPosition.z],
    args: [BALL_RADIUS],
    material: { restitution: 0.4, friction: 0.6 },
    linearDamping: 0.5,
    angularDamping: 0.5,
  }));

  const velocityRef = useRef<[number, number, number]>([0, 0, 0]);
  const positionRef = useRef<[number, number, number]>([
    ballPosition.x,
    ballPosition.y,
    ballPosition.z,
  ]);

  useEffect(() => {
    const unsubV = api.velocity.subscribe((v) => {
      velocityRef.current = v;
    });
    const unsubP = api.position.subscribe((p) => {
      positionRef.current = p;
    });
    return () => {
      unsubV();
      unsubP();
    };
  }, [api]);

  // Reset ball when hole changes
  useEffect(() => {
    if (prevPhaseRef.current !== "aiming" && phase === "aiming") {
      api.position.set(ballPosition.x, ballPosition.y, ballPosition.z);
      api.velocity.set(0, 0, 0);
      api.angularVelocity.set(0, 0, 0);
    }
    prevPhaseRef.current = phase;
  }, [phase, ballPosition, api]);

  // Fire shot when phase transitions to rolling
  useEffect(() => {
    if (phase === "rolling" && !hasShotRef.current) {
      hasShotRef.current = true;
      const maxImpulse = 10;
      const impulse = power * maxImpulse;
      const vx = Math.sin(aimAngle) * impulse;
      const vz = -Math.cos(aimAngle) * impulse;
      api.velocity.set(vx, 0, vz);
      stoppedFramesRef.current = 0;
    }
    if (phase !== "rolling") {
      hasShotRef.current = false;
    }
  }, [phase, power, aimAngle, api]);

  useFrame(() => {
    if (phase !== "rolling") return;

    const [vx, vy, vz] = velocityRef.current;
    const [px, py, pz] = positionRef.current;
    const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);

    // Update store position
    dispatch({
      type: "UPDATE_BALL_POSITION",
      position: { x: px, y: py, z: pz },
    });

    // Check if ball fell off
    if (py < -3) {
      const holeConfig = useGameStore.getState().getCurrentHoleConfig();
      api.position.set(
        holeConfig.ballStart.x,
        holeConfig.ballStart.y,
        holeConfig.ballStart.z,
      );
      api.velocity.set(0, 0, 0);
      api.angularVelocity.set(0, 0, 0);
      dispatch({ type: "BALL_STOPPED", position: holeConfig.ballStart });
      return;
    }

    if (speed < STOP_THRESHOLD) {
      stoppedFramesRef.current++;
      if (stoppedFramesRef.current >= STOP_FRAMES) {
        dispatch({
          type: "BALL_STOPPED",
          position: { x: px, y: py, z: pz },
        });
      }
    } else {
      stoppedFramesRef.current = 0;
    }
  });

  return (
    <mesh ref={ref} castShadow>
      <sphereGeometry args={[BALL_RADIUS, 16, 16]} />
      <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.1} />
    </mesh>
  );
}
