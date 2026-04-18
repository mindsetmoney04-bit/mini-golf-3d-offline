import { useBox, useCylinder } from "@react-three/cannon";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { useGameStore } from "../../hooks/useGameStore";
import type { HoleConfig, ObstacleConfig } from "../../types";

// Golf green course segment
function CourseFloor({ holeConfig }: { holeConfig: HoleConfig }) {
  return (
    <>
      {holeConfig.segments.map((seg) => {
        const [width, height, depth] = seg.size;
        return (
          <PhysicsFloor
            key={seg.id}
            position={[seg.position.x, seg.position.y, seg.position.z]}
            rotation={[seg.rotation.x, seg.rotation.y, seg.rotation.z]}
            size={[width, height, depth]}
          />
        );
      })}
    </>
  );
}

function PhysicsFloor({
  position,
  rotation,
  size,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  size: [number, number, number];
}) {
  const [ref] = useBox<THREE.Mesh>(() => ({
    type: "Static",
    position,
    rotation,
    args: size,
    material: { friction: 0.6, restitution: 0.2 },
  }));

  return (
    <mesh ref={ref} receiveShadow position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#2d7a3a" roughness={0.9} metalness={0} />
    </mesh>
  );
}

// Brick wall border for a segment
function CourseBorders({ holeConfig }: { holeConfig: HoleConfig }) {
  return (
    <>
      {holeConfig.segments.map((seg) => {
        const [width, , depth] = seg.size;
        const wallH = 0.4;
        const wallThick = 0.15;
        return (
          <group
            key={`border-${seg.id}`}
            position={[seg.position.x, seg.position.y, seg.position.z]}
            rotation={[seg.rotation.x, seg.rotation.y, seg.rotation.z]}
          >
            {/* Left wall */}
            <PhysicsWall
              position={[-(width / 2 + wallThick / 2), wallH / 2, 0]}
              size={[wallThick, wallH, depth]}
              color="#8b4513"
            />
            {/* Right wall */}
            <PhysicsWall
              position={[width / 2 + wallThick / 2, wallH / 2, 0]}
              size={[wallThick, wallH, depth]}
              color="#8b4513"
            />
            {/* Back wall */}
            <PhysicsWall
              position={[0, wallH / 2, -(depth / 2 + wallThick / 2)]}
              size={[width + wallThick * 2, wallH, wallThick]}
              color="#8b4513"
            />
            {/* Front wall */}
            <PhysicsWall
              position={[0, wallH / 2, depth / 2 + wallThick / 2]}
              size={[width + wallThick * 2, wallH, wallThick]}
              color="#8b4513"
            />
          </group>
        );
      })}
    </>
  );
}

function PhysicsWall({
  position,
  size,
  color,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
}) {
  const [ref] = useBox<THREE.Mesh>(() => ({
    type: "Static",
    position,
    args: size,
    material: { friction: 0.3, restitution: 0.6 },
  }));

  return (
    <mesh ref={ref} position={position} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  );
}

// Hole cup
function HoleCup({ position }: { position: [number, number, number] }) {
  const dispatch = useGameStore((s) => s.dispatch);
  const phase = useGameStore((s) => s.phase);
  const ballPosition = useGameStore((s) => s.ballPosition);

  useFrame(() => {
    if (phase !== "rolling" && phase !== "aiming") return;
    const dx = ballPosition.x - position[0];
    const dz = ballPosition.z - position[2];
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < 0.3 && phase === "rolling") {
      dispatch({ type: "HOLE_COMPLETE" });
    }
  });

  return (
    <group position={position}>
      {/* Hole cup - dark circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.18, 16]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
      {/* Flag pole */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1.0, 8]} />
        <meshStandardMaterial color="#cccccc" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Flag */}
      <mesh position={[0.15, 0.85, 0]}>
        <boxGeometry args={[0.3, 0.18, 0.01]} />
        <meshStandardMaterial color="#cc2222" />
      </mesh>
    </group>
  );
}

// Windmill obstacle
function Windmill({
  position,
  scale = [1, 1, 1],
}: {
  position: [number, number, number];
  scale?: [number, number, number];
}) {
  const bladesRef = useRef<THREE.Group>(null);
  const [bodyRef] = useBox<THREE.Mesh>(() => ({
    type: "Static",
    position: [position[0], position[1] + 0.5 * scale[1], position[2]],
    args: [0.5 * scale[0], 1.0 * scale[1], 0.5 * scale[2]],
  }));

  useFrame((_, delta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z += delta * 1.5;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Body */}
      <mesh ref={bodyRef} position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.5, 1.0, 0.5]} />
        <meshStandardMaterial color="#c8834a" roughness={0.7} />
      </mesh>
      {/* Rotating blades */}
      <group ref={bladesRef} position={[0, 0.75, 0.28]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            position={[0, 0, 0]}
            rotation={[0, 0, (Math.PI / 2) * i]}
          >
            <boxGeometry args={[0.08, 0.65, 0.05]} />
            <meshStandardMaterial color="#e8d8b0" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// Bumper obstacle
function Bumper({ position }: { position: [number, number, number] }) {
  const [ref] = useCylinder<THREE.Mesh>(() => ({
    type: "Static",
    position,
    args: [0.2, 0.2, 0.5, 12],
    material: { restitution: 1.2, friction: 0.1 },
  }));

  return (
    <mesh ref={ref} position={position} castShadow>
      <cylinderGeometry args={[0.2, 0.2, 0.5, 12]} />
      <meshStandardMaterial color="#22cc55" roughness={0.3} metalness={0.5} />
    </mesh>
  );
}

// Wall obstacle
function WallObstacle({ obstacle }: { obstacle: ObstacleConfig }) {
  const [ref] = useBox<THREE.Mesh>(() => ({
    type: "Static",
    position: [obstacle.position.x, obstacle.position.y, obstacle.position.z],
    args: [0.15, 0.5, 1.2],
    material: { restitution: 0.8, friction: 0.2 },
  }));

  return (
    <mesh
      ref={ref}
      position={[obstacle.position.x, obstacle.position.y, obstacle.position.z]}
      castShadow
    >
      <boxGeometry args={[0.15, 0.5, 1.2]} />
      <meshStandardMaterial color="#aa6633" roughness={0.7} />
    </mesh>
  );
}

// Aim direction indicator on the ground
function AimArrow() {
  const phase = useGameStore((s) => s.phase);
  const aimAngle = useGameStore((s) => s.aimAngle);
  const ballPos = useGameStore((s) => s.ballPosition);

  if (phase !== "aiming" && phase !== "charging") return null;

  const arrowLength = 1.5;
  const endX = ballPos.x + Math.sin(aimAngle) * arrowLength;
  const endZ = ballPos.z - Math.cos(aimAngle) * arrowLength;

  return (
    <group>
      {/* Aim line segments */}
      {[0.3, 0.6, 0.9, 1.2].map((t) => (
        <mesh
          key={t}
          position={[
            ballPos.x + Math.sin(aimAngle) * t,
            ballPos.y + 0.02,
            ballPos.z - Math.cos(aimAngle) * t,
          ]}
          rotation={[0, aimAngle, 0]}
        >
          <boxGeometry args={[0.04, 0.02, 0.15]} />
          <meshStandardMaterial
            color="#44ff88"
            emissive="#44ff88"
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
      {/* Arrowhead */}
      <mesh
        position={[endX, ballPos.y + 0.02, endZ]}
        rotation={[Math.PI / 2, aimAngle, 0]}
      >
        <coneGeometry args={[0.08, 0.2, 4]} />
        <meshStandardMaterial
          color="#44ff88"
          emissive="#44ff88"
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  );
}

// Crosshair on ball
function BallCrosshair() {
  const phase = useGameStore((s) => s.phase);
  const ballPos = useGameStore((s) => s.ballPosition);

  if (phase !== "aiming" && phase !== "charging") return null;

  return (
    <group position={[ballPos.x, ballPos.y + 0.05, ballPos.z]}>
      {/* Horizontal bar */}
      <mesh>
        <boxGeometry args={[0.5, 0.015, 0.015]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.8}
        />
      </mesh>
      {/* Vertical bar */}
      <mesh>
        <boxGeometry args={[0.015, 0.015, 0.5]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  );
}

export function GolfCourse({ holeConfig }: { holeConfig: HoleConfig }) {
  return (
    <>
      <CourseFloor holeConfig={holeConfig} />
      <CourseBorders holeConfig={holeConfig} />
      <HoleCup
        position={[
          holeConfig.holePosition.x,
          holeConfig.holePosition.y,
          holeConfig.holePosition.z,
        ]}
      />
      {holeConfig.obstacles.map((obs) => {
        if (obs.type === "windmill") {
          return (
            <Windmill
              key={obs.id}
              position={[obs.position.x, obs.position.y, obs.position.z]}
              scale={
                obs.scale ? [obs.scale.x, obs.scale.y, obs.scale.z] : [1, 1, 1]
              }
            />
          );
        }
        if (obs.type === "bumper") {
          return (
            <Bumper
              key={obs.id}
              position={[obs.position.x, obs.position.y, obs.position.z]}
            />
          );
        }
        if (obs.type === "wall") {
          return <WallObstacle key={obs.id} obstacle={obs} />;
        }
        return null;
      })}
      <AimArrow />
      <BallCrosshair />
    </>
  );
}
