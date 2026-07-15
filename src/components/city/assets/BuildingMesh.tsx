"use client";

import type { ReactNode } from "react";
import type { Building } from "@/lib/types";

const PALETTE = {
  cream: "#fff4e6",
  white: "#f8f9fa",
  softGray: "#dee2e6",
  terracotta: "#e8590c",
  clay: "#d9480f",
  blueGlass: "#74c0fc",
  deepGlass: "#4dabf7",
  hospital: "#fff5f5",
  school: "#fff9db",
  brick: "#e67700",
  mint: "#c3fae8",
  ink: "#212529",
};

function Windows({
  width,
  height,
  depth,
  floors,
  accent = PALETTE.blueGlass,
  night = false,
}: {
  width: number;
  height: number;
  depth: number;
  floors: number;
  accent?: string;
  night?: boolean;
}) {
  const cols = Math.max(2, Math.floor(width / 1.4));
  const rows = Math.max(1, Math.min(floors, Math.floor(height / 3.2)));
  const items: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = night && (r + c) % 3 !== 0;
      const x = -width / 2 + 0.9 + (c / Math.max(1, cols - 1)) * (width - 1.8);
      const y = -height / 2 + 1.4 + (r / Math.max(1, rows - 1 || 1)) * (height - 2.6);
      items.push(
        <mesh key={`f-${r}-${c}`} position={[x, y, depth / 2 + 0.02]}>
          <boxGeometry args={[0.55, 0.7, 0.05]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={lit ? 0.85 : 0.12}
            metalness={0.7}
            roughness={0.15}
            transparent
            opacity={0.85}
          />
        </mesh>
      );
      items.push(
        <mesh key={`b-${r}-${c}`} position={[x, y, -depth / 2 - 0.02]}>
          <boxGeometry args={[0.55, 0.7, 0.05]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={lit ? 0.55 : 0.08}
            metalness={0.7}
            roughness={0.2}
            transparent
            opacity={0.75}
          />
        </mesh>
      );
    }
  }
  return <group>{items}</group>;
}

function Roof({ width, depth, height, style = "hip" }: { width: number; depth: number; height: number; style?: "hip" | "flat" | "shed" }) {
  if (style === "flat") {
    return (
      <group position={[0, height / 2, 0]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[width * 1.05, 0.24, depth * 1.05]} />
          <meshStandardMaterial color="#868e96" roughness={0.85} />
        </mesh>
        <mesh position={[width * 0.25, 0.45, depth * 0.2]}>
          <boxGeometry args={[0.9, 0.5, 0.9]} />
          <meshStandardMaterial color="#adb5bd" />
        </mesh>
        <mesh position={[-width * 0.2, 0.55, -depth * 0.15]}>
          <boxGeometry args={[0.7, 0.7, 0.7]} />
          <meshStandardMaterial color="#ced4da" />
        </mesh>
      </group>
    );
  }
  if (style === "shed") {
    return (
      <mesh position={[0, height / 2 + 0.5, 0]} rotation={[0.15, 0, 0]} castShadow>
        <boxGeometry args={[width * 1.08, 0.28, depth * 1.08]} />
        <meshStandardMaterial color={PALETTE.terracotta} roughness={0.8} flatShading />
      </mesh>
    );
  }
  return (
    <mesh position={[0, height / 2 + 0.85, 0]} castShadow>
      <coneGeometry args={[Math.max(width, depth) * 0.72, 1.8, 4]} />
      <meshStandardMaterial color={PALETTE.terracotta} roughness={0.78} flatShading />
    </mesh>
  );
}

function Door({ depth, color = "#495057" }: { depth: number; color?: string }) {
  return (
    <mesh position={[0, -0.35, depth / 2 + 0.03]}>
      <boxGeometry args={[0.85, 1.5, 0.08]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  );
}

function Balcony({ y, z, width }: { y: number; z: number; width: number }) {
  return (
    <group position={[0, y, z]}>
      <mesh>
        <boxGeometry args={[width, 0.1, 0.7]} />
        <meshStandardMaterial color="#e9ecef" />
      </mesh>
      <mesh position={[0, 0.35, 0.32]}>
        <boxGeometry args={[width, 0.35, 0.06]} />
        <meshStandardMaterial color="#74c0fc" transparent opacity={0.4} metalness={0.8} />
      </mesh>
    </group>
  );
}

export function BuildingMesh({ building, night = false }: { building: Building; night?: boolean }) {
  const { kind, size, floors } = building;
  const w = size.x;
  const h = size.y;
  const d = size.z;

  if (kind === "hospital") {
    return (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color={PALETTE.hospital} roughness={0.55} />
        </mesh>
        <Windows width={w} height={h} depth={d} floors={floors} accent="#ffa8a8" night={night} />
        <Roof width={w} depth={d} height={h} style="flat" />
        <mesh position={[0, h / 2 + 0.8, 0]}>
          <boxGeometry args={[1.2, 0.25, 3.2]} />
          <meshStandardMaterial color="#fa5252" emissive="#fa5252" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, h / 2 + 0.8, 0]}>
          <boxGeometry args={[3.2, 0.25, 1.2]} />
          <meshStandardMaterial color="#fa5252" emissive="#fa5252" emissiveIntensity={0.4} />
        </mesh>
        <Door depth={d} color="#c92a2a" />
        <mesh position={[w * 0.35, 0.2, d / 2 + 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.5, 3]} />
          <meshStandardMaterial color="#e9ecef" />
        </mesh>
      </group>
    );
  }

  if (kind === "school") {
    return (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, h * 0.85, d]} />
          <meshStandardMaterial color={PALETTE.school} roughness={0.6} />
        </mesh>
        <Windows width={w} height={h * 0.85} depth={d} floors={Math.max(2, floors - 1)} accent="#ffd43b" night={night} />
        <Roof width={w} depth={d} height={h * 0.85} style="hip" />
        <Door depth={d} color="#e67700" />
        <mesh position={[0, -h * 0.2, d / 2 + 0.9]}>
          <boxGeometry args={[2.2, 0.9, 1.4]} />
          <meshStandardMaterial color="#ffe066" />
        </mesh>
      </group>
    );
  }

  if (kind === "metro") {
    return (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w * 1.1, h * 0.55, d * 1.1]} />
          <meshStandardMaterial color="#e7f5ff" metalness={0.2} roughness={0.4} />
        </mesh>
        <mesh position={[0, h * 0.15, 0]}>
          <cylinderGeometry args={[Math.min(w, d) * 0.35, Math.min(w, d) * 0.4, h * 0.35, 12]} />
          <meshStandardMaterial color="#748ffc" metalness={0.5} roughness={0.2} />
        </mesh>
        <mesh position={[0, h * 0.45, 0]}>
          <boxGeometry args={[1.6, 1.8, 1.6]} />
          <meshStandardMaterial color="#4c6ef5" emissive="#748ffc" emissiveIntensity={0.35} />
        </mesh>
        <Door depth={d * 1.1} color="#364fc7" />
      </group>
    );
  }

  if (kind === "parking") {
    return (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w * 1.3, h * 0.35, d * 1.3]} />
          <meshStandardMaterial color="#adb5bd" roughness={0.9} />
        </mesh>
        {[0.35, 0.7].map((t) => (
          <mesh key={t} position={[0, -h * 0.15 + t * h * 0.5, 0]}>
            <boxGeometry args={[w * 1.25, 0.18, d * 1.25]} />
            <meshStandardMaterial color="#868e96" />
          </mesh>
        ))}
        <mesh position={[-w * 0.55, 0.2, d * 0.7]}>
          <boxGeometry args={[0.8, 2.2, 0.15]} />
          <meshStandardMaterial color="#339af0" emissive="#339af0" emissiveIntensity={0.3} />
        </mesh>
      </group>
    );
  }

  if (kind === "itpark" || kind === "office") {
    const glass = kind === "itpark" ? PALETTE.deepGlass : PALETTE.blueGlass;
    return (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color="#f1f3f5" roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0, d / 2 + 0.04]}>
          <boxGeometry args={[w * 0.92, h * 0.9, 0.08]} />
          <meshStandardMaterial
            color={glass}
            emissive={glass}
            emissiveIntensity={night ? 0.45 : 0.18}
            metalness={0.85}
            roughness={0.1}
            transparent
            opacity={0.7}
          />
        </mesh>
        <Windows width={w} height={h} depth={d} floors={floors} accent={glass} night={night} />
        <Roof width={w} depth={d} height={h} style="flat" />
        <mesh position={[0, -h / 2 + 0.5, d / 2 + 0.5]}>
          <boxGeometry args={[w * 0.7, 1, 1]} />
          <meshStandardMaterial color="#e9ecef" />
        </mesh>
        <Door depth={d} color="#1864ab" />
      </group>
    );
  }

  if (kind === "commercial") {
    return (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, h * 0.7, d]} />
          <meshStandardMaterial color={PALETTE.white} roughness={0.5} />
        </mesh>
        <mesh position={[0, -h * 0.15, d / 2 + 0.05]}>
          <boxGeometry args={[w * 0.95, h * 0.28, 0.1]} />
          <meshStandardMaterial color="#ff922b" emissive="#ff922b" emissiveIntensity={0.25} />
        </mesh>
        <Windows width={w} height={h * 0.7} depth={d} floors={Math.max(2, floors - 1)} night={night} />
        <Roof width={w} depth={d} height={h * 0.7} style="shed" />
        <Door depth={d} color="#d9480f" />
        <mesh position={[0, h * 0.2, d / 2 + 0.35]}>
          <boxGeometry args={[w * 0.6, 0.5, 0.15]} />
          <meshStandardMaterial color="#212529" />
        </mesh>
      </group>
    );
  }

  // residential villa / apartment
  const body = floors > 6 ? PALETTE.softGray : floors > 3 ? PALETTE.cream : PALETTE.mint;
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={body} roughness={0.65} />
      </mesh>
      <Windows width={w} height={h} depth={d} floors={floors} night={night} />
      <Roof width={w} depth={d} height={h} style={floors > 5 ? "flat" : "hip"} />
      <Door depth={d} color="#5c3d2e" />
      {floors >= 3 && <Balcony y={0.2} z={d / 2 + 0.35} width={Math.min(2.4, w * 0.55)} />}
      {floors >= 5 && <Balcony y={h * 0.2} z={d / 2 + 0.35} width={Math.min(2.2, w * 0.5)} />}
      <mesh position={[w * 0.35, -h / 2 + 0.4, d / 2 + 0.8]}>
        <boxGeometry args={[1.2, 0.8, 1]} />
        <meshStandardMaterial color="#fab005" />
      </mesh>
    </group>
  );
}
