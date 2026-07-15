"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useSimStore } from "@/store/simStore";
import type { Vehicle, VehicleType } from "@/lib/types";
import { VEHICLE_SPECS } from "@/lib/types";
import { hash01 } from "@/components/city/assets/Props";

function CarBody({
  type,
  color,
  braking,
  night,
  indicator,
}: {
  type: VehicleType;
  color: string;
  braking: boolean;
  night: boolean;
  indicator: Vehicle["indicator"];
}) {
  const specs = VEHICLE_SPECS[type];
  const w = specs.width;
  const h = specs.height;
  const l = specs.length;
  const isBike = type === "bike";
  const cabinH = isBike ? h * 0.35 : h * 0.45;
  const bodyH = isBike ? h * 0.35 : h * 0.4;

  return (
    <group>
      {/* Chassis */}
      <mesh position={[0, bodyH / 2, 0]} castShadow>
        <boxGeometry args={[w, bodyH, l]} />
        <meshStandardMaterial color={color} metalness={0.55} roughness={0.35} />
      </mesh>
      {/* Soft rounded hood lip */}
      {!isBike && (
        <mesh position={[0, bodyH * 0.7, l * 0.28]} castShadow>
          <boxGeometry args={[w * 0.92, bodyH * 0.35, l * 0.35]} />
          <meshStandardMaterial color={color} metalness={0.5} roughness={0.4} />
        </mesh>
      )}
      {/* Cabin / glass */}
      {!isBike && (
        <mesh position={[0, bodyH + cabinH / 2, -l * 0.05]} castShadow>
          <boxGeometry args={[w * 0.82, cabinH, l * 0.45]} />
          <meshStandardMaterial
            color="#a5d8ff"
            metalness={0.8}
            roughness={0.1}
            transparent
            opacity={0.75}
            emissive="#74c0fc"
            emissiveIntensity={night ? 0.2 : 0.05}
          />
        </mesh>
      )}
      {type === "bus" && (
        <mesh position={[0, bodyH + cabinH * 0.8, 0]} castShadow>
          <boxGeometry args={[w * 0.9, h * 0.5, l * 0.85]} />
          <meshStandardMaterial color={color} metalness={0.4} roughness={0.45} />
        </mesh>
      )}
      {(type === "truck" || type === "fire") && (
        <mesh position={[0, bodyH + 0.55, -l * 0.15]} castShadow>
          <boxGeometry args={[w * 0.9, 1.1, l * 0.55]} />
          <meshStandardMaterial color={type === "fire" ? "#fa5252" : "#868e96"} />
        </mesh>
      )}
      {type === "ambulance" && (
        <mesh position={[0, bodyH + 0.7, -0.2]} castShadow>
          <boxGeometry args={[w * 0.85, 1.1, l * 0.55]} />
          <meshStandardMaterial color="#f8f9fa" />
        </mesh>
      )}
      {/* Wheels */}
      {([-1, 1] as const).flatMap((side) =>
        (isBike ? [0] : [-l * 0.3, l * 0.3]).map((z) => (
          <mesh key={`${side}-${z}`} position={[side * (w / 2 + 0.05), 0.28, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.28, 0.28, isBike ? 0.18 : 0.22, 10]} />
            <meshStandardMaterial color="#212529" roughness={0.9} />
          </mesh>
        ))
      )}
      {/* Headlights */}
      {!isBike &&
        ([-1, 1] as const).map((side) => (
          <mesh key={`hl-${side}`} position={[side * w * 0.3, bodyH * 0.55, l / 2 + 0.02]}>
            <boxGeometry args={[0.22, 0.14, 0.06]} />
            <meshStandardMaterial
              color="#fff9db"
              emissive="#ffe066"
              emissiveIntensity={night ? 1.4 : 0.35}
            />
          </mesh>
        ))}
      {/* Brake lights */}
      {!isBike &&
        ([-1, 1] as const).map((side) => (
          <mesh key={`bl-${side}`} position={[side * w * 0.3, bodyH * 0.55, -l / 2 - 0.02]}>
            <boxGeometry args={[0.22, 0.12, 0.06]} />
            <meshStandardMaterial
              color="#fa5252"
              emissive="#fa5252"
              emissiveIntensity={braking ? 1.6 : 0.25}
            />
          </mesh>
        ))}
      {/* Indicators */}
      {indicator !== "none" && !isBike && (
        <mesh
          position={[
            indicator === "left" ? -w / 2 - 0.02 : w / 2 + 0.02,
            bodyH * 0.6,
            l * 0.35,
          ]}
        >
          <boxGeometry args={[0.08, 0.12, 0.2]} />
          <meshStandardMaterial color="#fcc419" emissive="#fcc419" emissiveIntensity={1.5} />
        </mesh>
      )}
      {/* Emergency light bar */}
      {(type === "police" || type === "ambulance" || type === "fire") && (
        <mesh position={[0, bodyH + cabinH + 0.1, 0]}>
          <boxGeometry args={[w * 0.55, 0.14, 0.35]} />
          <meshStandardMaterial
            color={type === "police" ? "#4dabf7" : "#fa5252"}
            emissive={type === "police" ? "#4dabf7" : "#fa5252"}
            emissiveIntensity={1.2}
          />
        </mesh>
      )}
      {type === "taxi" && (
        <mesh position={[0, bodyH + cabinH + 0.12, 0]}>
          <boxGeometry args={[0.5, 0.18, 0.35]} />
          <meshStandardMaterial color="#fcc419" emissive="#fcc419" emissiveIntensity={0.5} />
        </mesh>
      )}
    </group>
  );
}

/** Detailed low-poly vehicles — pooled render of live sim vehicles. */
export function Vehicles() {
  const vehicles = useSimStore((s) => s.vehicles);
  const select = useSimStore((s) => s.select);
  const weather = useSimStore((s) => s.weather);
  const night = weather === "night" || weather === "fog";
  const groupRefs = useRef<Map<string, THREE.Group>>(new Map());

  // Cap extreme counts for visual FPS while keeping sim intact
  const visible = useMemo(() => vehicles.slice(0, 160), [vehicles]);

  useFrame(() => {
    for (const v of visible) {
      const g = groupRefs.current.get(v.id);
      if (!g) continue;
      g.position.set(v.position.x, 0, v.position.z);
      // Smooth yaw following path direction
      const targetYaw = v.rotation;
      let dy = targetYaw - g.rotation.y;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      g.rotation.y += dy * 0.2;
      // Subtle body lean into turns
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -dy * 0.35, 0.1);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, v.speed > 1 ? -0.02 : 0, 0.1);
    }
  });

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        const point = e.point;
        let best: { id: string; d: number } | null = null;
        for (const v of vehicles) {
          const d = Math.hypot(v.position.x - point.x, v.position.z - point.z);
          if (d < 3.5 && (!best || d < best.d)) best = { id: v.id, d };
        }
        if (best) select({ type: "vehicle", id: best.id });
      }}
    >
      {visible.map((v) => (
        <group
          key={v.id}
          ref={(g) => {
            if (g) groupRefs.current.set(v.id, g);
            else groupRefs.current.delete(v.id);
          }}
          position={[v.position.x, 0, v.position.z]}
          rotation={[0, v.rotation, 0]}
        >
          <CarBody
            type={v.type}
            color={v.color}
            braking={v.speed < v.targetSpeed - 1 || v.targetSpeed < 0.5}
            night={night}
            indicator={v.indicator}
          />
        </group>
      ))}
    </group>
  );
}

export function GhostVehicles() {
  const ghosts = useSimStore((s) => s.predictions.ghostVehicles);
  const show = useSimStore((s) => s.showPredictions);
  if (!show) return null;

  return (
    <group>
      {ghosts.map((g, i) => (
        <mesh
          key={g.id}
          position={[g.position.x, 0.55, g.position.z]}
          rotation={[0, g.rotation, 0]}
        >
          <boxGeometry args={[1.5, 1.0, 3.2]} />
          <meshStandardMaterial
            color="#74c0fc"
            transparent
            opacity={0.18 + hash01(i) * 0.08}
            emissive="#4dabf7"
            emissiveIntensity={0.7}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
