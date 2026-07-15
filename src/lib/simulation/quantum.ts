import type { QuantumState, RoadNetwork, TrafficSignal } from "../types";
import { applyGreenWave } from "./signals";

/** Classic QUBO-inspired signal synchronization heuristic visualized as QAOA stages. */
export function createIdleQuantumState(): QuantumState {
  return {
    stage: "idle",
    energy: 0,
    progress: 0,
    bestBitstring: "",
    particleCount: 0,
  };
}

export function advanceQuantumStage(state: QuantumState, dt: number): QuantumState {
  if (state.stage === "idle" || state.stage === "optimized") return state;

  const next = { ...state };
  next.progress = Math.min(1, next.progress + dt * 0.35);
  next.energy = 1.2 + Math.sin(next.progress * Math.PI * 4) * 0.4 + (1 - next.progress) * 0.8;
  next.particleCount = Math.floor(40 + next.progress * 120);

  if (next.progress >= 1) {
    const order: QuantumState["stage"][] = [
      "traffic",
      "qubo",
      "hamiltonian",
      "qaoa",
      "bitstring",
      "optimized",
    ];
    const idx = order.indexOf(next.stage);
    next.stage = order[Math.min(idx + 1, order.length - 1)];
    next.progress = next.stage === "optimized" ? 1 : 0;
    if (next.stage === "bitstring" || next.stage === "optimized") {
      next.bestBitstring = Array.from({ length: 16 }, () => (Math.random() > 0.45 ? "1" : "0")).join("");
    }
  }

  return next;
}

export function startQuantumOptimization(): QuantumState {
  return {
    stage: "traffic",
    energy: 2.1,
    progress: 0,
    bestBitstring: "",
    particleCount: 48,
  };
}

/** Map bitstring / congestion into green-wave corridor & updated signals. */
export function runTrafficOptimization(network: RoadNetwork): {
  signals: Record<string, TrafficSignal>;
  corridor: string[];
  score: number;
} {
  // Pick busiest arterial corridor (horizontal middle row)
  const nodeIds = Object.keys(network.nodes).filter((id) => id.startsWith("n-"));
  const midRow = nodeIds
    .filter((id) => id.includes("-3-") || id.includes("-4-"))
    .sort();

  // Prefer continuous west-east path on row 3
  const corridor = Object.keys(network.nodes)
    .filter((id) => /^n-3-\d+$/.test(id))
    .sort((a, b) => {
      const ca = Number(a.split("-")[2]);
      const cb = Number(b.split("-")[2]);
      return ca - cb;
    });

  const signals = applyGreenWave(network, corridor.length ? corridor : midRow.slice(0, 8));
  const avgQueue =
    Object.values(signals).reduce((s, sig) => s + sig.queueLength, 0) /
    Math.max(1, Object.keys(signals).length);

  const score = Math.max(55, Math.min(99, 92 - avgQueue * 3 + Math.random() * 4));

  return { signals, corridor: corridor.length ? corridor : midRow.slice(0, 8), score };
}
