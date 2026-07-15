"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useSimStore } from "@/store/simStore";

function asphaltColor(c: number, heatmap: boolean): THREE.Color {
  if (!heatmap) return new THREE.Color("#3c4148");
  if (c < 0.25) return new THREE.Color("#3d8c40");
  if (c < 0.45) return new THREE.Color("#74b816");
  if (c < 0.65) return new THREE.Color("#f08c00");
  if (c < 0.8) return new THREE.Color("#f76707");
  return new THREE.Color("#e03131");
}

export function Roads() {
  const network = useSimStore((s) => s.network);
  const showHeatmap = useSimStore((s) => s.showHeatmap);
  const greenWaveCorridor = useSimStore((s) => s.greenWaveCorridor);
  const emergencyCorridor = useSimStore((s) => s.emergencyCorridor);
  const asphaltRefs = useRef<Record<string, THREE.Mesh>>({});

  const edges = useMemo(() => Object.values(network.edges).filter((e) => e.from < e.to), [network.edges]);

  useFrame(({ clock }) => {
    const pulse = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2);
    for (const edge of edges) {
      const mesh = asphaltRefs.current[edge.id];
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const inGreen = greenWaveCorridor.includes(edge.from) && greenWaveCorridor.includes(edge.to);
      const inEmergency = emergencyCorridor.includes(edge.from) && emergencyCorridor.includes(edge.to);
      if (inEmergency) {
        mat.color.set("#4dabf7");
        mat.emissive.set("#228be6");
        mat.emissiveIntensity = 0.25 + pulse * 0.25;
      } else if (inGreen) {
        mat.color.set("#51cf66");
        mat.emissive.set("#2f9e44");
        mat.emissiveIntensity = 0.2 + pulse * 0.25;
      } else {
        mat.color.copy(asphaltColor(edge.congestion, showHeatmap));
        mat.emissive.set("#000000");
        mat.emissiveIntensity = showHeatmap ? edge.congestion * 0.12 : 0;
      }
    }
  });

  return (
    <group>
      {edges.map((edge) => {
        const from = network.nodes[edge.from]?.position;
        const to = network.nodes[edge.to]?.position;
        if (!from || !to) return null;

        const dx = to.x - from.x;
        const dz = to.z - from.z;
        const length = Math.hypot(dx, dz);
        const midX = (from.x + to.x) / 2;
        const midZ = (from.z + to.z) / 2;
        const angle = Math.atan2(dx, dz);
        const roadW = edge.isHighway ? 10 : 7.2;
        const walkW = roadW + 3.6;

        const dashCount = Math.max(2, Math.floor(length / 4));

        return (
          <group key={edge.id} position={[midX, 0, midZ]} rotation={[0, -angle, 0]}>
            {/* Sidewalk */}
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[walkW, length]} />
              <meshStandardMaterial color="#e9ecef" roughness={0.95} />
            </mesh>
            {/* Curbs */}
            {[-1, 1].map((side) => (
              <mesh key={`curb-${side}`} position={[side * (roadW / 2 + 0.15), 0.08, 0]}>
                <boxGeometry args={[0.3, 0.16, length]} />
                <meshStandardMaterial color="#ced4da" roughness={0.85} />
              </mesh>
            ))}
            {/* Asphalt */}
            <mesh
              ref={(m) => {
                if (m) asphaltRefs.current[edge.id] = m;
              }}
              position={[0, 0.05, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              receiveShadow
            >
              <planeGeometry args={[roadW, length]} />
              <meshStandardMaterial color="#3c4148" roughness={0.92} metalness={0.05} />
            </mesh>
            {/* Yellow center line */}
            <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.18, length * 0.92]} />
              <meshStandardMaterial color="#fcc419" emissive="#fab005" emissiveIntensity={0.2} />
            </mesh>
            {/* White dashed lane markings */}
            {Array.from({ length: dashCount }).map((_, i) => {
              const t = (i + 0.5) / dashCount - 0.5;
              return (
                <group key={i} position={[0, 0.075, t * length * 0.9]}>
                  <mesh position={[-roadW * 0.22, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.12, 1.4]} />
                    <meshStandardMaterial color="#f8f9fa" />
                  </mesh>
                  <mesh position={[roadW * 0.22, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.12, 1.4]} />
                    <meshStandardMaterial color="#f8f9fa" />
                  </mesh>
                </group>
              );
            })}
            {/* Edge white lines */}
            {[-1, 1].map((side) => (
              <mesh key={`edge-${side}`} position={[side * (roadW / 2 - 0.2), 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.12, length * 0.96]} />
                <meshStandardMaterial color="#f1f3f5" />
              </mesh>
            ))}
            {/* Median on highways */}
            {edge.isHighway && (
              <mesh position={[0, 0.12, 0]}>
                <boxGeometry args={[0.55, 0.2, length * 0.88]} />
                <meshStandardMaterial color="#2f9e44" roughness={0.9} />
              </mesh>
            )}
            {/* Turn arrows near ends */}
            {[-0.32, 0.32].map((tz) => (
              <mesh key={tz} position={[tz > 0 ? roadW * 0.22 : -roadW * 0.22, 0.076, tz * length]} rotation={[-Math.PI / 2, 0, tz > 0 ? 0 : Math.PI]}>
                <planeGeometry args={[0.7, 1.1]} />
                <meshStandardMaterial color="#f8f9fa" transparent opacity={0.85} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Intersections with zebra crossings */}
      {Object.values(network.nodes)
        .filter((n) => n.isIntersection)
        .map((n) => (
          <group key={n.id} position={[n.position.x, 0, n.position.z]}>
            <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[5.2, 28]} />
              <meshStandardMaterial color="#343a40" roughness={0.9} />
            </mesh>
            {/* Soft rounded ring curb */}
            <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[5.1, 5.55, 28]} />
              <meshStandardMaterial color="#dee2e6" />
            </mesh>
            {/* Zebra crossings on 4 sides */}
            {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rot, qi) => (
              <group key={qi} rotation={[0, rot, 0]} position={[0, 0.07, 4.2]}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <mesh key={i} position={[(i - 2.5) * 0.55, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.35, 2.2]} />
                    <meshStandardMaterial color="#f8f9fa" />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        ))}

      {/* Roundabout center island */}
      {Object.values(network.nodes)
        .filter((n) => n.id.startsWith("round-"))
        .map((n) => (
          <group key={`island-${n.id}`} position={[n.position.x * 0.35, 0, n.position.z * 0.35]}>
            <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[4.5, 24]} />
              <meshStandardMaterial color="#69db7c" />
            </mesh>
          </group>
        ))}
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5.5, 28]} />
        <meshStandardMaterial color="#51cf66" roughness={1} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.8, 1.1, 0.4, 10]} />
        <meshStandardMaterial color="#f8f9fa" />
      </mesh>
    </group>
  );
}
