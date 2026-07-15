import type { PredictionLayer, RoadNetwork, SimulationMetrics, Vehicle } from "../types";

export function computeMetrics(
  vehicles: Vehicle[],
  network: RoadNetwork,
  optimizationScore: number
): SimulationMetrics {
  const count = vehicles.length || 1;
  const averageSpeed = vehicles.reduce((s, v) => s + v.speed, 0) / count;
  const averageDelay = vehicles.reduce((s, v) => s + v.waitingTime, 0) / count;
  const queueLength = Object.values(network.signals).reduce((s, sig) => s + sig.queueLength, 0);
  const travelTime = vehicles.reduce((s, v) => s + v.eta, 0) / count;
  const fuelConsumption = vehicles.reduce((s, v) => s + (100 - v.fuel) * 0.02, 0);
  const co2Emission = fuelConsumption * 2.31 + averageDelay * count * 0.05;
  const dens =
    count /
    Math.max(
      1,
      Object.keys(network.edges).length
    );
  const greens = Object.values(network.signals).filter((s) => s.phase === "green").length;
  const signalEfficiency =
    (greens / Math.max(1, Object.keys(network.signals).length)) * 100 - averageDelay * 2;

  return {
    vehicleCount: vehicles.length,
    averageSpeed,
    averageDelay,
    queueLength,
    travelTime,
    fuelConsumption,
    co2Emission,
    optimizationScore,
    trafficDensity: dens,
    signalEfficiency: Math.max(0, Math.min(100, signalEfficiency)),
  };
}

export function computePredictions(
  vehicles: Vehicle[],
  network: RoadNetwork,
  t: number
): PredictionLayer {
  const edges = Object.values(network.edges);
  const congestionMap = edges.map((e) => {
    const base = e.congestion;
    const wave = 0.15 + 0.1 * Math.sin(t * 0.4 + e.length);
    return Math.min(1, base + wave + Math.random() * 0.05);
  });

  const densityMap = congestionMap.map((c) => Math.min(1, c * 0.9 + 0.1));
  const waitTimeMap = congestionMap.map((c) => c * 18);
  const co2Map = congestionMap.map((c) => c * 1.4);

  // Ghost hologram vehicles — predicted future positions
  const ghostVehicles = vehicles
    .filter((_, i) => i % 5 === 0)
    .slice(0, 80)
    .map((v, i) => {
      const ahead = 6 + (i % 5);
      return {
        id: `ghost-${v.id}`,
        position: {
          x: v.position.x + Math.sin(v.rotation) * ahead,
          y: 0.4,
          z: v.position.z + Math.cos(v.rotation) * ahead,
        },
        rotation: v.rotation,
      };
    });

  return { densityMap, congestionMap, waitTimeMap, co2Map, ghostVehicles };
}

export function updateEdgeCongestion(network: RoadNetwork, vehicles: Vehicle[]): RoadNetwork {
  const counts: Record<string, number> = {};
  for (const v of vehicles) {
    if (v.pathIndex >= v.path.length - 1) continue;
    const key = `e-${v.path[v.pathIndex]}-${v.path[v.pathIndex + 1]}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }

  const edges = { ...network.edges };
  for (const id of Object.keys(edges)) {
    const load = (counts[id] ?? 0) / 6;
    edges[id] = {
      ...edges[id],
      congestion: Math.min(1, edges[id].congestion * 0.85 + load * 0.35),
    };
  }
  return { ...network, edges };
}
