"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useSimStore } from "@/store/simStore";
import { hash01 } from "@/components/city/assets/Props";

type Ped = {
  id: string;
  x: number;
  z: number;
  yaw: number;
  bounce: number;
  speed: number;
  color: string;
  mode: "walk" | "wait" | "park" | "cycle";
  path: Array<[number, number]>;
  idx: number;
  t: number;
  phase: number;
};

function makePeds(count: number): Ped[] {
  const peds: Ped[] = [];
  for (let i = 0; i < count; i++) {
    const cx = (hash01(i * 3) - 0.5) * 160;
    const cz = (hash01(i * 7 + 1) - 0.5) * 160;
    const modeRoll = hash01(i * 11);
    const mode: Ped["mode"] =
      modeRoll > 0.88 ? "cycle" : modeRoll > 0.7 ? "park" : modeRoll > 0.55 ? "wait" : "walk";
    const path: Array<[number, number]> = [];
    for (let p = 0; p < 4; p++) {
      path.push([cx + (hash01(i + p * 13) - 0.5) * 18, cz + (hash01(i + p * 17) - 0.5) * 18]);
    }
    const color = new THREE.Color().setHSL(hash01(i + 9), 0.55, 0.52).getStyle();
    peds.push({
      id: `ped-${i}`,
      x: path[0][0],
      z: path[0][1],
      yaw: 0,
      bounce: 0,
      speed: 1.2 + hash01(i + 5) * 1.4,
      color,
      mode,
      path,
      idx: 0,
      t: 0,
      phase: hash01(i) * Math.PI * 2,
    });
  }
  return peds;
}

export function Pedestrians() {
  const playing = useSimStore((s) => s.playing);
  const speedMul = useSimStore((s) => s.speed);
  const peds = useMemo(() => makePeds(48), []);
  const group = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Keep simple mesh roots as children; update transforms via matrix on wrappers
  const wrappers = useRef<THREE.Group[]>([]);

  useFrame((_, dt) => {
    if (!playing) return;
    const step = dt * speedMul;
    peds.forEach((ped, i) => {
      if (ped.mode === "wait") {
        ped.bounce = Math.sin(performance.now() * 0.002 + ped.phase) * 0.02;
      } else if (ped.mode === "park") {
        ped.phase += step * 0.4;
        ped.bounce = Math.sin(ped.phase) * 0.03;
      } else {
        const from = ped.path[ped.idx];
        const to = ped.path[(ped.idx + 1) % ped.path.length];
        ped.t += (step * ped.speed * (ped.mode === "cycle" ? 1.8 : 1)) / 12;
        if (ped.t >= 1) {
          ped.t = 0;
          ped.idx = (ped.idx + 1) % ped.path.length;
        }
        ped.x = from[0] + (to[0] - from[0]) * ped.t;
        ped.z = from[1] + (to[1] - from[1]) * ped.t;
        ped.yaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
        ped.bounce = Math.abs(Math.sin(ped.t * Math.PI * 4)) * 0.08;
      }

      const w = wrappers.current[i];
      if (!w) return;
      dummy.position.set(ped.x, ped.bounce, ped.z);
      dummy.rotation.set(0, ped.yaw, 0);
      dummy.updateMatrix();
      w.position.copy(dummy.position);
      w.rotation.copy(dummy.rotation);
    });
  });

  return (
    <group ref={group}>
      {peds.map((ped, i) => (
        <group
          key={ped.id}
          ref={(g) => {
            if (g) wrappers.current[i] = g;
          }}
          position={[ped.x, 0, ped.z]}
        >
          <mesh position={[0, 0.85, 0]} castShadow>
            <sphereGeometry args={[0.18, 8, 8]} />
            <meshStandardMaterial color="#ffe0c2" />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.18, 0.55, 8]} />
            <meshStandardMaterial color={ped.color} roughness={0.7} />
          </mesh>
          {ped.mode === "cycle" ? (
            <mesh position={[0, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.35, 0.04, 6, 12]} />
              <meshStandardMaterial color="#212529" />
            </mesh>
          ) : (
            <>
              <mesh position={[-0.12, 0.15, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.35, 6]} />
                <meshStandardMaterial color="#343a40" />
              </mesh>
              <mesh position={[0.12, 0.15, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.35, 6]} />
                <meshStandardMaterial color="#343a40" />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  );
}
