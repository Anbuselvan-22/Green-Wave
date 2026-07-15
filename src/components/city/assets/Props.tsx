"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Seeded hash for stable visual variation without touching sim RNG */
export function hash01(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function Tree({
  position,
  scale = 1,
  variant = 0,
  sway = true,
}: {
  position: [number, number, number];
  scale?: number;
  variant?: number;
  sway?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const canopy = variant % 3;
  const trunkH = 1.6 + (variant % 4) * 0.25;
  const green = ["#2f9e44", "#40c057", "#2b8a3e", "#37b24d", "#087f5b"][variant % 5];

  useFrame(({ clock }) => {
    if (!sway || !group.current) return;
    group.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + variant) * 0.03;
  });

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh position={[0, trunkH / 2, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.2, trunkH, 6]} />
        <meshStandardMaterial color="#6d4c41" roughness={0.9} />
      </mesh>
      {canopy === 0 && (
        <mesh position={[0, trunkH + 0.9, 0]} castShadow>
          <icosahedronGeometry args={[1.15, 0]} />
          <meshStandardMaterial color={green} roughness={0.85} flatShading />
        </mesh>
      )}
      {canopy === 1 && (
        <>
          <mesh position={[0, trunkH + 0.55, 0]} castShadow>
            <coneGeometry args={[1.2, 1.6, 7]} />
            <meshStandardMaterial color={green} roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, trunkH + 1.4, 0]} castShadow>
            <coneGeometry args={[0.85, 1.2, 7]} />
            <meshStandardMaterial color="#51cf66" roughness={0.85} flatShading />
          </mesh>
        </>
      )}
      {canopy === 2 && (
        <>
          <mesh position={[-0.35, trunkH + 0.7, 0.1]} castShadow>
            <sphereGeometry args={[0.7, 6, 5]} />
            <meshStandardMaterial color={green} roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0.4, trunkH + 0.85, -0.15]} castShadow>
            <sphereGeometry args={[0.85, 6, 5]} />
            <meshStandardMaterial color="#37b24d" roughness={0.85} flatShading />
          </mesh>
        </>
      )}
    </group>
  );
}

export function PalmTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.2, 4.4, 6]} />
        <meshStandardMaterial color="#c2a07a" roughness={0.8} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[Math.cos((i / 5) * Math.PI * 2) * 0.3, 4.4, Math.sin((i / 5) * Math.PI * 2) * 0.3]}
          rotation={[0.6, (i / 5) * Math.PI * 2, 0.2]}
          castShadow
        >
          <boxGeometry args={[0.15, 0.05, 1.8]} />
          <meshStandardMaterial color="#2f9e44" roughness={0.8} flatShading />
        </mesh>
      ))}
    </group>
  );
}

export function Bush({ position, scale = 1, color = "#40c057" }: { position: [number, number, number]; scale?: number; color?: string }) {
  return (
    <mesh position={position} scale={scale} castShadow>
      <icosahedronGeometry args={[0.55, 0]} />
      <meshStandardMaterial color={color} roughness={0.9} flatShading />
    </mesh>
  );
}

export function StreetLamp({
  position,
  night = false,
}: {
  position: [number, number, number];
  night?: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.22, 0.28, 0.16, 8]} />
        <meshStandardMaterial color="#868e96" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.3, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 4.4, 8]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0.55, 4.35, 0]} rotation={[0, 0, -Math.PI / 2.4]}>
        <cylinderGeometry args={[0.04, 0.04, 1.1, 6]} />
        <meshStandardMaterial color="#adb5bd" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[1.0, 4.15, 0]}>
        <sphereGeometry args={[0.2, 10, 10]} />
        <meshStandardMaterial
          color="#fff3bf"
          emissive="#ffe066"
          emissiveIntensity={night ? 1.6 : 0.15}
        />
      </mesh>
      {night && <pointLight position={[1.0, 4.1, 0]} intensity={3.2} distance={16} color="#ffe8a3" />}
    </group>
  );
}

export function Bench({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[1.4, 0.1, 0.45]} />
        <meshStandardMaterial color="#e9ecef" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.7, -0.18]}>
        <boxGeometry args={[1.4, 0.45, 0.08]} />
        <meshStandardMaterial color="#dee2e6" roughness={0.7} />
      </mesh>
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.22, 0]}>
          <boxGeometry args={[0.08, 0.44, 0.4]} />
          <meshStandardMaterial color="#868e96" metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

export function BusShelter({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 1.4, -0.55]}>
        <boxGeometry args={[3.2, 2.4, 0.08]} />
        <meshStandardMaterial color="#a5d8ff" transparent opacity={0.35} metalness={0.8} roughness={0.1} />
      </mesh>
      <mesh position={[0, 2.65, 0]}>
        <boxGeometry args={[3.3, 0.12, 1.4]} />
        <meshStandardMaterial color="#495057" metalness={0.4} />
      </mesh>
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, 1.3, 0]}>
          <boxGeometry args={[0.08, 2.6, 0.08]} />
          <meshStandardMaterial color="#868e96" metalness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 0.35, 0.2]}>
        <boxGeometry args={[2.6, 0.12, 0.5]} />
        <meshStandardMaterial color="#e9ecef" />
      </mesh>
    </group>
  );
}

export function TrafficSign({ position, kind = "stop" }: { position: [number, number, number]; kind?: "stop" | "yield" | "speed" }) {
  const color = kind === "stop" ? "#fa5252" : kind === "yield" ? "#fcc419" : "#339af0";
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 2.2, 6]} />
        <meshStandardMaterial color="#ced4da" metalness={0.5} />
      </mesh>
      <mesh position={[0, 2.3, 0]}>
        {kind === "yield" ? <coneGeometry args={[0.45, 0.7, 3]} /> : <boxGeometry args={[0.7, 0.7, 0.08]} />}
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.15} />
      </mesh>
    </group>
  );
}

export function FlowerBed({ position, color = "#f783ac" }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[2.2, 0.16, 1.1]} />
        <meshStandardMaterial color="#8d6e63" roughness={1} />
      </mesh>
      {[-0.6, -0.2, 0.2, 0.6].map((x, i) => (
        <mesh key={x} position={[x, 0.28, (i % 2) * 0.2 - 0.1]}>
          <sphereGeometry args={[0.16, 6, 5]} />
          <meshStandardMaterial color={i % 2 ? color : "#ff922b"} roughness={0.7} flatShading />
        </mesh>
      ))}
    </group>
  );
}

export function WaterPatch({ position, size = [14, 10] }: { position: [number, number, number]; size?: [number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const m = ref.current.material as THREE.MeshStandardMaterial;
    m.emissiveIntensity = 0.08 + Math.sin(clock.elapsedTime * 0.8) * 0.04;
  });
  return (
    <mesh ref={ref} position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[Math.min(size[0], size[1]) / 2, 24]} />
      <meshStandardMaterial color="#4dabf7" metalness={0.6} roughness={0.15} emissive="#74c0fc" emissiveIntensity={0.1} />
    </mesh>
  );
}

export function ParkPath({ position, size = [3, 12], rotation = 0 }: { position: [number, number, number]; size?: [number, number]; rotation?: number }) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, rotation]} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial color="#e9ecef" roughness={0.95} />
    </mesh>
  );
}

export function GrassPatch({
  position,
  size = [10, 10],
  color = "#8ce99a",
}: {
  position: [number, number, number];
  size?: [number, number];
  color?: string;
}) {
  return (
    <mesh position={[position[0], 0.01, position[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  );
}

export function Playground({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <GrassPatch position={[0, 0, 0]} size={[8, 8]} color="#a9e34b" />
      <mesh position={[0, 1.2, 0]}>
        <torusGeometry args={[1.2, 0.08, 8, 16]} />
        <meshStandardMaterial color="#ff6b6b" metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.1, 1.2, 0.1]} />
        <meshStandardMaterial color="#adb5bd" />
      </mesh>
      <mesh position={[2.2, 0.55, 1]} rotation={[0, 0, 0.4]}>
        <boxGeometry args={[0.12, 1.4, 0.12]} />
        <meshStandardMaterial color="#fcc419" />
      </mesh>
      <mesh position={[-2, 0.35, -1.2]}>
        <boxGeometry args={[1.6, 0.7, 0.7]} />
        <meshStandardMaterial color="#339af0" />
      </mesh>
    </group>
  );
}

export function ParkingLot({ position, stalls = 6 }: { position: [number, number, number]; stalls?: number }) {
  const width = stalls * 2.6;
  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, 8]} />
        <meshStandardMaterial color="#495057" roughness={0.95} />
      </mesh>
      {Array.from({ length: stalls }).map((_, i) => (
        <mesh key={i} position={[(i - (stalls - 1) / 2) * 2.6, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, 7.2]} />
          <meshStandardMaterial color="#f8f9fa" />
        </mesh>
      ))}
    </group>
  );
}

export function useSharedBox() {
  return useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
}
