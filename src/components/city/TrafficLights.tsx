"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useSimStore } from "@/store/simStore";

const PHASE_COLOR = {
  red: "#fa5252",
  yellow: "#fcc419",
  green: "#40c057",
} as const;

function SignalHead({
  phase,
  optimized,
  pulse,
}: {
  phase: "red" | "yellow" | "green";
  optimized: boolean;
  pulse: number;
}) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.55, 1.55, 0.35]} />
        <meshStandardMaterial color="#212529" metalness={0.4} roughness={0.4} />
      </mesh>
      {(["red", "yellow", "green"] as const).map((p, i) => {
        const on = phase === p;
        return (
          <mesh key={p} position={[0, 0.5 - i * 0.45, 0.2]}>
            <circleGeometry args={[0.14, 14]} />
            <meshStandardMaterial
              color={PHASE_COLOR[p]}
              emissive={PHASE_COLOR[p]}
              emissiveIntensity={on ? (optimized ? 1.6 : 1.2) * pulse : 0.08}
              transparent
              opacity={on ? 1 : 0.35}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export function TrafficLights() {
  const signals = useSimStore((s) => s.network.signals);
  const select = useSimStore((s) => s.select);
  const weather = useSimStore((s) => s.weather);
  const night = weather === "night" || weather === "fog";
  const pulse = useRef(1);

  useFrame(({ clock }) => {
    pulse.current = 0.75 + 0.25 * Math.sin(clock.elapsedTime * 4);
  });

  return (
    <group>
      {Object.values(signals).map((sig) => (
        <group
          key={sig.id}
          position={[sig.position.x + 4.2, 0, sig.position.z + 4.2]}
          onClick={(e) => {
            e.stopPropagation();
            select({ type: "signal", id: sig.id });
          }}
        >
          {/* Base */}
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.25, 0.32, 0.2, 10]} />
            <meshStandardMaterial color="#868e96" metalness={0.5} />
          </mesh>
          {/* Pole */}
          <mesh position={[0, 2.4, 0]}>
            <cylinderGeometry args={[0.07, 0.09, 4.8, 10]} />
            <meshStandardMaterial color="#adb5bd" metalness={0.65} roughness={0.3} />
          </mesh>
          {/* Arm */}
          <mesh position={[0.7, 4.75, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 1.4, 8]} />
            <meshStandardMaterial color="#adb5bd" metalness={0.65} />
          </mesh>
          {/* Main signal head */}
          <group position={[1.35, 4.75, 0]}>
            <SignalHead phase={sig.phase} optimized={sig.optimized} pulse={pulse.current} />
          </group>
          {/* Pedestrian signal */}
          <group position={[-0.35, 2.4, 0.35]}>
            <mesh>
              <boxGeometry args={[0.35, 0.7, 0.2]} />
              <meshStandardMaterial color="#212529" />
            </mesh>
            <mesh position={[0, 0.15, 0.12]}>
              <circleGeometry args={[0.08, 10]} />
              <meshStandardMaterial
                color="#fa5252"
                emissive="#fa5252"
                emissiveIntensity={sig.phase === "red" ? 1 : 0.1}
              />
            </mesh>
            <mesh position={[0, -0.15, 0.12]}>
              <circleGeometry args={[0.08, 10]} />
              <meshStandardMaterial
                color="#40c057"
                emissive="#40c057"
                emissiveIntensity={sig.phase === "green" ? 1 : 0.1}
              />
            </mesh>
          </group>
          {/* Countdown disc */}
          <group position={[0.2, 5.55, 0]}>
            <mesh>
              <boxGeometry args={[0.9, 0.45, 0.08]} />
              <meshStandardMaterial
                color="#087f5b"
                emissive={PHASE_COLOR[sig.phase]}
                emissiveIntensity={0.35}
                transparent
                opacity={0.85}
              />
            </mesh>
            {/* Progress ring instead of font Text (avoids remote font hang) */}
            <mesh position={[0, 0, 0.06]} rotation={[0, 0, 0]}>
              <ringGeometry
                args={[0.12, 0.2, 16, 1, 0, Math.max(0.2, (sig.countdown / 16) * Math.PI * 2)]}
              />
              <meshBasicMaterial color="#e6fcf5" />
            </mesh>
          </group>
          {night && (
            <pointLight
              position={[1.35, 4.75, 0.4]}
              intensity={2}
              distance={10}
              color={PHASE_COLOR[sig.phase]}
            />
          )}
        </group>
      ))}
    </group>
  );
}
