"use client";

import { useMemo } from "react";
import { useSimStore } from "@/store/simStore";
import {
  Tree,
  PalmTree,
  Bush,
  StreetLamp,
  Bench,
  BusShelter,
  TrafficSign,
  FlowerBed,
  WaterPatch,
  ParkPath,
  GrassPatch,
  Playground,
  ParkingLot,
  hash01,
} from "@/components/city/assets/Props";

/** Dense handcrafted-feeling park / street life layers (visual only). */
export function CityLife() {
  const network = useSimStore((s) => s.network);
  const weather = useSimStore((s) => s.weather);
  const night = weather === "night" || weather === "fog";

  const layout = useMemo(() => {
    const nodes = Object.values(network.nodes).filter((n) => n.isIntersection);
    const parks: Array<{ x: number; z: number; id: string }> = [];
    const lamps: Array<{ x: number; z: number; id: string }> = [];
    const trees: Array<{ x: number; z: number; id: string; palm?: boolean; scale: number }> = [];
    const signs: Array<{ x: number; z: number; id: string }> = [];
    const shelters: Array<{ x: number; z: number; id: string; rot: number }> = [];

    // Central park
    parks.push({ x: -42, z: -42, id: "park-a" });
    parks.push({ x: 48, z: 35, id: "park-b" });
    parks.push({ x: -30, z: 50, id: "park-c" });

    nodes.forEach((n, i) => {
      if (i % 2 === 0) {
        lamps.push({ x: n.position.x + 6.5, z: n.position.z + 6.5, id: `lamp-a-${n.id}` });
        lamps.push({ x: n.position.x - 6.5, z: n.position.z - 6.5, id: `lamp-b-${n.id}` });
      }
      if (i % 4 === 0) {
        signs.push({ x: n.position.x + 5, z: n.position.z - 5, id: `sign-${n.id}` });
      }
      if (i % 5 === 0) {
        shelters.push({
          x: n.position.x + 8,
          z: n.position.z,
          id: `shelter-${n.id}`,
          rot: hash01(i + 2) * Math.PI,
        });
      }
      for (let t = 0; t < 3; t++) {
        const a = hash01(i * 13 + t) * Math.PI * 2;
        trees.push({
          x: n.position.x + Math.cos(a) * (7 + hash01(i + t) * 4),
          z: n.position.z + Math.sin(a) * (7 + hash01(i + t * 3) * 4),
          id: `ntree-${n.id}-${t}`,
          palm: hash01(i + t * 9) > 0.8,
          scale: 0.8 + hash01(i + t * 5) * 0.5,
        });
      }
    });

    // Avenue tree rows
    for (let i = -3; i <= 3; i++) {
      trees.push({ x: i * 18, z: -90, id: `ave-s-${i}`, scale: 1 });
      trees.push({ x: i * 18, z: 90, id: `ave-n-${i}`, scale: 1 });
      trees.push({ x: -90, z: i * 18, id: `ave-w-${i}`, scale: 0.95, palm: i % 3 === 0 });
      trees.push({ x: 90, z: i * 18, id: `ave-e-${i}`, scale: 0.95, palm: i % 3 === 1 });
    }

    return { parks, lamps, trees, signs, shelters };
  }, [network.nodes]);

  return (
    <group>
      {layout.parks.map((p, pi) => (
        <group key={p.id} position={[p.x, 0, p.z]}>
          <GrassPatch position={[0, 0, 0]} size={[22, 22]} color={pi === 1 ? "#8ce99a" : "#69db7c"} />
          <WaterPatch position={[2, 0.06, -1]} size={[8, 8]} />
          <ParkPath position={[0, 0.04, 0]} size={[2.2, 18]} />
          <ParkPath position={[0, 0.04, 0]} size={[16, 2.2]} rotation={Math.PI / 2} />
          <Playground position={[-6, 0, 5]} />
          <FlowerBed position={[6, 0, 6]} color="#ff6b6b" />
          <FlowerBed position={[7, 0, -5]} color="#da77f2" />
          <Bench position={[-4, 0, -6]} rotation={0.4} />
          <Bench position={[5, 0, 3]} rotation={-0.6} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <Tree
                key={i}
                position={[Math.cos(a) * 9, 0, Math.sin(a) * 9]}
                scale={0.85 + hash01(i + pi * 3) * 0.4}
                variant={i + pi}
              />
            );
          })}
          <Bush position={[3, 0.3, 4]} />
          <Bush position={[-5, 0.3, -3]} color="#37b24d" />
          <PalmTree position={[0, 0, 0]} scale={1.1} />
        </group>
      ))}

      <ParkingLot position={[55, 0, -50]} stalls={8} />
      <ParkingLot position={[-55, 0, 45]} stalls={6} />

      {/* Industrial soft buffer */}
      <GrassPatch position={[70, 0, 70]} size={[24, 18]} color="#a9e34b" />

      {layout.trees.map((t) =>
        t.palm ? (
          <PalmTree key={t.id} position={[t.x, 0, t.z]} scale={t.scale} />
        ) : (
          <Tree key={t.id} position={[t.x, 0, t.z]} scale={t.scale} variant={t.id.length} />
        )
      )}

      {layout.lamps.map((l) => (
        <StreetLamp key={l.id} position={[l.x, 0, l.z]} night={night} />
      ))}

      {layout.signs.map((s, i) => (
        <TrafficSign key={s.id} position={[s.x, 0, s.z]} kind={i % 3 === 0 ? "stop" : i % 3 === 1 ? "yield" : "speed"} />
      ))}

      {layout.shelters.map((s) => (
        <BusShelter key={s.id} position={[s.x, 0, s.z]} rotation={s.rot} />
      ))}
    </group>
  );
}
