"use client";

import { useMemo } from "react";
import { useSimStore } from "@/store/simStore";
import { BuildingMesh } from "@/components/city/assets/BuildingMesh";
import {
  Tree,
  PalmTree,
  Bush,
  StreetLamp,
  Bench,
  FlowerBed,
  hash01,
} from "@/components/city/assets/Props";

export function Buildings() {
  const buildings = useSimStore((s) => s.network.buildings);
  const select = useSimStore((s) => s.select);
  const weather = useSimStore((s) => s.weather);
  const night = weather === "night" || weather === "fog";

  return (
    <group>
      {buildings.map((b) => (
        <group
          key={b.id}
          position={[b.position.x, b.size.y / 2, b.position.z]}
          rotation={[0, b.rotation, 0]}
          onClick={(e) => {
            e.stopPropagation();
            select({ type: "building", id: b.id });
          }}
        >
          <BuildingMesh building={b} night={night} />
          {/* Footing / plinth */}
          <mesh position={[0, -b.size.y / 2 + 0.08, 0]} receiveShadow>
            <boxGeometry args={[b.size.x + 1.2, 0.16, b.size.z + 1.2]} />
            <meshStandardMaterial color="#dee2e6" roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Legacy landmark kinds from network + enriched neighborhood details */
export function Landmarks() {
  const landmarks = useSimStore((s) => s.network.landmarks);
  const buildings = useSimStore((s) => s.network.buildings);
  const weather = useSimStore((s) => s.weather);
  const night = weather === "night" || weather === "fog";

  const extras = useMemo(() => {
    const items: Array<{
      id: string;
      kind: "tree" | "palm" | "bush" | "lamp" | "bench" | "flower";
      position: [number, number, number];
      scale: number;
      rotation: number;
    }> = [];

    buildings.forEach((b, bi) => {
      const seed = bi * 17 + 3;
      for (let i = 0; i < 2; i++) {
        const a = hash01(seed + i * 3) * Math.PI * 2;
        const r = 5 + hash01(seed + i * 7) * 8;
        items.push({
          id: `near-${b.id}-${i}`,
          kind: hash01(seed + i) > 0.72 ? "palm" : "tree",
          position: [b.position.x + Math.cos(a) * r, 0, b.position.z + Math.sin(a) * r],
          scale: 0.75 + hash01(seed + i * 11) * 0.55,
          rotation: a,
        });
      }
      items.push({
        id: `bush-${b.id}`,
        kind: "bush",
        position: [b.position.x + 3.5, 0.3, b.position.z + 2.5],
        scale: 0.9,
        rotation: 0,
      });
      if (bi % 2 === 0) {
        items.push({
          id: `flower-${b.id}`,
          kind: "flower",
          position: [b.position.x - 3, 0, b.position.z + 3.5],
          scale: 1,
          rotation: 0,
        });
      }
      if (bi % 3 === 0) {
        items.push({
          id: `bench-${b.id}`,
          kind: "bench",
          position: [b.position.x + 4.5, 0, b.position.z - 3],
          scale: 1,
          rotation: hash01(seed) * Math.PI,
        });
      }
    });
    return items;
  }, [buildings]);

  return (
    <group>
      {landmarks.map((l, i) => {
        if (l.kind === "tree") {
          return (
            <Tree
              key={l.id}
              position={[l.position.x, 0, l.position.z]}
              scale={l.scale}
              variant={i}
              sway={i % 4 === 0}
            />
          );
        }
        if (l.kind === "lamp") {
          return (
            <StreetLamp
              key={l.id}
              position={[l.position.x, 0, l.position.z]}
              night={night && i % 3 === 0}
            />
          );
        }
        if (l.kind === "billboard") {
          return (
            <group key={l.id} position={[l.position.x, 0, l.position.z]}>
              <mesh position={[0, 2.5, 0]}>
                <boxGeometry args={[0.12, 5, 0.12]} />
                <meshStandardMaterial color="#868e96" metalness={0.5} />
              </mesh>
              <mesh position={[0, 4.2, 0.2]}>
                <boxGeometry args={[4.2, 2.4, 0.15]} />
                <meshStandardMaterial color="#e7f5ff" emissive="#74c0fc" emissiveIntensity={night ? 0.55 : 0.2} />
              </mesh>
            </group>
          );
        }
        return null;
      })}

      {extras.map((e) => {
        if (e.kind === "tree") return <Tree key={e.id} position={e.position} scale={e.scale} variant={e.id.length} />;
        if (e.kind === "palm") return <PalmTree key={e.id} position={e.position} scale={e.scale * 0.85} />;
        if (e.kind === "bush") return <Bush key={e.id} position={e.position} scale={e.scale} />;
        if (e.kind === "bench") return <Bench key={e.id} position={e.position} rotation={e.rotation} />;
        if (e.kind === "flower") return <FlowerBed key={e.id} position={e.position} />;
        return null;
      })}
    </group>
  );
}
