import type { RoadNetwork, TrafficSignal, SignalPhase, Vehicle } from "../types";

export function tickSignals(
  signals: Record<string, TrafficSignal>,
  dt: number,
  greenWaveActive: boolean,
  emergencyCorridor: string[]
): Record<string, TrafficSignal> {
  const next: Record<string, TrafficSignal> = {};

  for (const sig of Object.values(signals)) {
    const updated = { ...sig };

    // Emergency priority: hold green on corridor nodes
    if (emergencyCorridor.includes(sig.nodeId)) {
      updated.phase = "green";
      updated.countdown = Math.max(updated.countdown, 8);
      updated.optimized = true;
      next[sig.id] = updated;
      continue;
    }

    updated.countdown -= dt;
    if (updated.countdown <= 0) {
      const transition = nextPhase(updated.phase);
      updated.phase = transition;
      updated.countdown =
        transition === "green"
          ? updated.cycleGreen + (greenWaveActive ? updated.greenWaveOffset * 0.15 : 0)
          : transition === "yellow"
            ? updated.cycleYellow
            : updated.cycleRed - (greenWaveActive ? 2 : 0);
    }
    next[sig.id] = updated;
  }

  return next;
}

function nextPhase(phase: SignalPhase): SignalPhase {
  if (phase === "green") return "yellow";
  if (phase === "yellow") return "red";
  return "green";
}

/** Synchronize signal offsets along a corridor for green-wave progression. */
export function applyGreenWave(
  network: RoadNetwork,
  corridorNodeIds: string[],
  waveSpeed = 14
): Record<string, TrafficSignal> {
  const signals = { ...network.signals };
  let cumulative = 0;
  let prevPos = network.nodes[corridorNodeIds[0]]?.position;

  corridorNodeIds.forEach((nodeId, index) => {
    const node = network.nodes[nodeId];
    if (!node?.signalId) return;
    const sig = signals[node.signalId];
    if (!sig) return;

    if (prevPos && node) {
      cumulative += Math.hypot(node.position.x - prevPos.x, node.position.z - prevPos.z);
    }
    prevPos = node.position;

    const offset = cumulative / waveSpeed;
    signals[node.signalId] = {
      ...sig,
      greenWaveOffset: offset,
      optimized: true,
      phase: index % 3 === 0 ? "green" : sig.phase,
      countdown: Math.max(4, sig.cycleGreen - (offset % sig.cycleGreen)),
    };
  });

  return signals;
}

export function signalAllowsPassage(
  network: RoadNetwork,
  nodeId: string,
  isEmergency: boolean
): boolean {
  if (isEmergency) return true;
  const node = network.nodes[nodeId];
  if (!node?.signalId) return true;
  const sig = network.signals[node.signalId];
  if (!sig) return true;
  return sig.phase === "green" || sig.phase === "yellow";
}

export function updateSignalQueues(
  signals: Record<string, TrafficSignal>,
  vehicles: Vehicle[],
  network: RoadNetwork
): Record<string, TrafficSignal> {
  const counts: Record<string, number> = {};
  for (const v of vehicles) {
    if (v.speed > 1.5) continue;
    const nodeId = v.path[v.pathIndex + 1] ?? v.path[v.pathIndex];
    if (!nodeId) continue;
    const node = network.nodes[nodeId];
    if (!node?.signalId) continue;
    counts[node.signalId] = (counts[node.signalId] ?? 0) + 1;
  }

  const next = { ...signals };
  for (const id of Object.keys(next)) {
    next[id] = { ...next[id], queueLength: counts[id] ?? 0 };
  }
  return next;
}
