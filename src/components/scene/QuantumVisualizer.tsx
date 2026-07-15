"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useSimStore } from "@/store/simStore";

const STAGES = ["traffic", "qubo", "hamiltonian", "qaoa", "bitstring", "optimized"] as const;

export function QuantumVisualizer() {
  const quantum = useSimStore((s) => s.quantum);
  const show = useSimStore((s) => s.showQuantum);
  const group = useRef<THREE.Group>(null);
  const particles = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 200;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 8 + (i % 7);
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (i % 10) * 0.4;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!show || quantum.stage === "idle") return;
    if (group.current) group.current.rotation.y = clock.elapsedTime * 0.25;
    if (particles.current) {
      const pos = particles.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) + Math.sin(clock.elapsedTime * 2 + i) * 0.02;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
  });

  if (!show || quantum.stage === "idle") return null;

  const stageIndex = STAGES.indexOf(quantum.stage as (typeof STAGES)[number]);

  return (
    <group ref={group} position={[0, 18, -70]}>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, i * 1.2, 0]}>
          <ringGeometry args={[6 + i * 1.5, 6.15 + i * 1.5, 48]} />
          <meshStandardMaterial
            color={i <= stageIndex ? "#22c55e" : "#1e3a8a"}
            emissive={i <= stageIndex ? "#4ade80" : "#1d4ed8"}
            emissiveIntensity={0.8}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}

      <points ref={particles}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#a5f3fc" size={0.35} transparent opacity={0.85} depthWrite={false} />
      </points>

      {STAGES.map((stage, i) => (
        <mesh key={stage} position={[(i - 2.5) * 2.2, 10, 0]}>
          <boxGeometry args={[1.8, 0.35, 0.2]} />
          <meshStandardMaterial
            color={i <= stageIndex ? "#69db7c" : "#343a40"}
            emissive={i <= stageIndex ? "#40c057" : "#000000"}
            emissiveIntensity={i === stageIndex ? 0.8 : 0.1}
          />
        </mesh>
      ))}
    </group>
  );
}
