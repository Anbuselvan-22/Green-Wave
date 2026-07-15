"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { useSimStore } from "@/store/simStore";

function Birds() {
  const birds = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      r: 40 + (i % 5) * 12,
      y: 28 + (i % 4) * 6,
      speed: 0.15 + (i % 7) * 0.03,
      phase: i * 0.7,
    }));
  }, []);
  const refs = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock }) => {
    birds.forEach((b, i) => {
      const g = refs.current[i];
      if (!g) return;
      const t = clock.elapsedTime * b.speed + b.phase;
      g.position.set(Math.cos(t) * b.r, b.y + Math.sin(t * 2) * 1.5, Math.sin(t) * b.r);
      g.rotation.y = -t + Math.PI / 2;
    });
  });

  return (
    <group>
      {birds.map((b, i) => (
        <group
          key={b.id}
          ref={(g) => {
            refs.current[i] = g;
          }}
        >
          <mesh rotation={[0, 0, 0.4]}>
            <boxGeometry args={[0.8, 0.05, 0.15]} />
            <meshStandardMaterial color="#495057" />
          </mesh>
          <mesh rotation={[0, 0, -0.4]} position={[0.1, 0, 0]}>
            <boxGeometry args={[0.8, 0.05, 0.15]} />
            <meshStandardMaterial color="#495057" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Soft volumetric cloud billboards — no remote texture fetch */
function SoftClouds({ dense }: { dense: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (group.current) group.current.position.x = (group.current.position.x + dt * 0.8) % 40;
  });
  const clouds = [
    { x: -50, y: 55, z: -30, s: 18 },
    { x: 40, y: 60, z: 35, s: 22 },
    { x: 10, y: 70, z: -60, s: 16 },
    { x: -20, y: 58, z: 50, s: 20 },
  ];
  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <mesh key={i} position={[c.x, c.y, c.z]}>
          <sphereGeometry args={[c.s * 0.35, 10, 8]} />
          <meshStandardMaterial
            color="#f8f9fa"
            transparent
            opacity={dense ? 0.35 : 0.18}
            depthWrite={false}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  );
}

export function EnvironmentFX() {
  const weather = useSimStore((s) => s.weather);
  const rainRef = useRef<THREE.Points>(null);

  const rainPositions = useMemo(() => {
    const count = 1600;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 220;
      pos[i * 3 + 1] = Math.random() * 80;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 220;
    }
    return pos;
  }, []);

  useFrame((_, dt) => {
    if (!rainRef.current || weather !== "rain") return;
    const positions = rainRef.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < positions.count; i++) {
      let y = positions.getY(i) - dt * 42;
      if (y < 0) y = 60 + Math.random() * 20;
      positions.setY(i, y);
    }
    positions.needsUpdate = true;
  });

  const isNight = weather === "night";
  const isFog = weather === "fog";
  const isRain = weather === "rain";
  const isCloudy = weather === "cloudy";

  const sunIntensity = isNight ? 0.18 : isCloudy ? 0.55 : isFog ? 0.35 : isRain ? 0.4 : 1.15;
  const ambient = isNight ? 0.28 : isFog ? 0.45 : isRain ? 0.4 : 0.62;
  const bg = isNight ? "#0b1220" : isFog ? "#cfd8e3" : isRain ? "#9aa7b5" : "#b7d6f5";

  return (
    <>
      <color attach="background" args={[bg]} />
      <fog
        attach="fog"
        args={[isFog ? "#c5ced8" : isNight ? "#0b1220" : "#c8daf0", isFog ? 35 : 90, isFog ? 140 : 280]}
      />

      {/* Procedural sun disc */}
      {!isNight && (
        <mesh position={[80, 90, 40]}>
          <sphereGeometry args={[6, 16, 16]} />
          <meshBasicMaterial color={isRain || isCloudy ? "#ffe8cc" : "#fff3bf"} />
        </mesh>
      )}

      <ambientLight intensity={ambient} color={isNight ? "#91a7ff" : "#fff4e6"} />
      <hemisphereLight
        intensity={0.45}
        color={isNight ? "#748ffc" : "#d0ebff"}
        groundColor={isNight ? "#212529" : "#d8f5a2"}
      />
      <directionalLight
        castShadow
        position={[70, 95, 45]}
        intensity={sunIntensity}
        color={isNight ? "#868e96" : "#ffe8cc"}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
        shadow-camera-far={260}
        shadow-camera-left={-130}
        shadow-camera-right={130}
        shadow-camera-top={130}
        shadow-camera-bottom={-130}
      />
      <directionalLight position={[-40, 30, -20]} intensity={isNight ? 0.1 : 0.25} color="#a5d8ff" />

      {isNight && <Stars radius={180} depth={60} count={1800} factor={3} saturation={0} fade speed={0.5} />}
      <SoftClouds dense={isCloudy || isFog || isRain} />

      {isRain && (
        <points ref={rainRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[rainPositions, 3]} />
          </bufferGeometry>
          <pointsMaterial color="#d0ebff" size={0.32} transparent opacity={0.55} depthWrite={false} />
        </points>
      )}

      <Birds />
    </>
  );
}

export function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial color="#8ce99a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        <ringGeometry args={[150, 210, 64]} />
        <meshStandardMaterial color="#69db7c" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[100, 150, 64]} />
        <meshStandardMaterial color="#a9e34b" roughness={1} />
      </mesh>
    </group>
  );
}

export function GreenWaveRipple() {
  const corridor = useSimStore((s) => s.greenWaveCorridor);
  const active = useSimStore((s) => s.greenWaveActive);
  const network = useSimStore((s) => s.network);
  const ring = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ring.current || !active) return;
    const s = 1 + (clock.elapsedTime % 3) * 2.2;
    ring.current.scale.set(s, s, s);
    const mat = ring.current.material as THREE.MeshStandardMaterial;
    mat.opacity = Math.max(0, 0.5 - (clock.elapsedTime % 3) * 0.16);
  });

  if (!active || corridor.length === 0) return null;
  const mid = network.nodes[corridor[Math.floor(corridor.length / 2)]]?.position;
  if (!mid) return null;

  return (
    <mesh ref={ring} position={[mid.x, 0.25, mid.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[4, 6.5, 48]} />
      <meshStandardMaterial
        color="#69db7c"
        emissive="#40c057"
        emissiveIntensity={1.1}
        transparent
        opacity={0.45}
        depthWrite={false}
      />
    </mesh>
  );
}
