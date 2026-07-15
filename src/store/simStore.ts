"use client";

import { create } from "zustand";
import { generateCityNetwork } from "@/lib/city/generateCity";
import { buildGraph } from "@/lib/city/pathfinding";
import { computeMetrics, computePredictions, updateEdgeCongestion } from "@/lib/simulation/metrics";
import {
  advanceQuantumStage,
  createIdleQuantumState,
  runTrafficOptimization,
  startQuantumOptimization,
} from "@/lib/simulation/quantum";
import { tickSignals, updateSignalQueues } from "@/lib/simulation/signals";
import { spawnEmergency, spawnFleet, spawnVehicle, tickVehicles } from "@/lib/simulation/vehicles";
import type {
  CameraMode,
  PredictionLayer,
  QuantumState,
  RoadNetwork,
  SelectionState,
  SimulationMetrics,
  Vehicle,
  WeatherMode,
} from "@/lib/types";
import type Graph from "graphology";

interface SimState {
  network: RoadNetwork;
  graph: Graph;
  vehicles: Vehicle[];
  metrics: SimulationMetrics;
  predictions: PredictionLayer;
  quantum: QuantumState;
  playing: boolean;
  speed: number;
  weather: WeatherMode;
  cameraMode: CameraMode;
  selection: SelectionState;
  greenWaveActive: boolean;
  greenWaveCorridor: string[];
  emergencyCorridor: string[];
  showHeatmap: boolean;
  showPredictions: boolean;
  showQuantum: boolean;
  focusTarget: { x: number; y: number; z: number } | null;
  time: number;
  init: (vehicleCount?: number) => void;
  tick: (dt: number) => void;
  setPlaying: (v: boolean) => void;
  setSpeed: (v: number) => void;
  setWeather: (w: WeatherMode) => void;
  setCameraMode: (m: CameraMode) => void;
  reset: () => void;
  spawnMore: (n?: number) => void;
  rushHour: () => void;
  triggerEmergency: () => void;
  runOptimization: () => void;
  select: (sel: SelectionState) => void;
  setFocus: (p: { x: number; y: number; z: number } | null) => void;
  toggleHeatmap: () => void;
  togglePredictions: () => void;
  toggleQuantum: () => void;
}

const emptyMetrics: SimulationMetrics = {
  vehicleCount: 0,
  averageSpeed: 0,
  averageDelay: 0,
  queueLength: 0,
  travelTime: 0,
  fuelConsumption: 0,
  co2Emission: 0,
  optimizationScore: 0,
  trafficDensity: 0,
  signalEfficiency: 0,
};

function bootstrap(count = 140) {
  const network = generateCityNetwork(7);
  const graph = buildGraph(network);
  const vehicles = spawnFleet(network, graph, count);
  return { network, graph, vehicles };
}

export const useSimStore = create<SimState>((set, get) => {
  // Lightweight shell first — full fleet created in CityScene.init()
  const network = generateCityNetwork(7);
  const graph = buildGraph(network);

  return {
    network,
    graph,
    vehicles: [],
    metrics: emptyMetrics,
    predictions: {
      densityMap: [],
      congestionMap: [],
      waitTimeMap: [],
      co2Map: [],
      ghostVehicles: [],
    },
    quantum: createIdleQuantumState(),
    playing: true,
    speed: 1,
    weather: "sunny",
    cameraMode: "isometric",
    selection: { type: null, id: null },
    greenWaveActive: false,
    greenWaveCorridor: [],
    emergencyCorridor: [],
    showHeatmap: true,
    showPredictions: false,
    showQuantum: false,
    focusTarget: null,
    time: 0,

    init: (vehicleCount = 140) => {
      const b = bootstrap(vehicleCount);
      set({
        network: b.network,
        graph: b.graph,
        vehicles: b.vehicles,
        quantum: createIdleQuantumState(),
        greenWaveActive: false,
        greenWaveCorridor: [],
        emergencyCorridor: [],
        selection: { type: null, id: null },
        time: 0,
      });
    },

    tick: (rawDt: number) => {
      const state = get();
      if (!state.playing) return;
      const dt = Math.min(0.05, rawDt) * state.speed;
      const time = state.time + dt;

      let signals = tickSignals(
        state.network.signals,
        dt,
        state.greenWaveActive,
        state.emergencyCorridor
      );
      let network = { ...state.network, signals };
      const vehicles = tickVehicles(state.vehicles, network, state.graph, dt);
      signals = updateSignalQueues(signals, vehicles, network);
      network = updateEdgeCongestion({ ...network, signals }, vehicles);

      let quantum = state.quantum;
      if (quantum.stage !== "idle" && quantum.stage !== "optimized") {
        quantum = advanceQuantumStage(quantum, dt);
        if (quantum.stage === "optimized" && !state.greenWaveActive) {
          const result = runTrafficOptimization(network);
          network = { ...network, signals: result.signals };
          set({
            greenWaveActive: true,
            greenWaveCorridor: result.corridor,
            metrics: {
              ...computeMetrics(vehicles, network, result.score),
            },
          });
        }
      }

      const metrics = computeMetrics(
        vehicles,
        network,
        get().metrics.optimizationScore || (state.greenWaveActive ? 88 : 62)
      );
      const predictions = computePredictions(vehicles, network, time);

      // Clear emergency corridor after vehicles pass
      let emergencyCorridor = state.emergencyCorridor;
      if (emergencyCorridor.length) {
        const stillActive = vehicles.some(
          (v) => v.isEmergency && v.type === "ambulance" && v.path.some((n) => emergencyCorridor.includes(n))
        );
        if (!stillActive) emergencyCorridor = [];
      }

      set({ network, vehicles, metrics, predictions, quantum, time, emergencyCorridor });
    },

    setPlaying: (playing) => set({ playing }),
    setSpeed: (speed) => set({ speed }),
    setWeather: (weather) => set({ weather }),
    setCameraMode: (cameraMode) => set({ cameraMode }),

    reset: () => get().init(140),

    spawnMore: (n = 40) => {
      const { network, graph, vehicles } = get();
      const extra = spawnFleet(network, graph, n);
      set({ vehicles: [...vehicles, ...extra] });
    },

    rushHour: () => {
      const { network, graph, vehicles } = get();
      const extra = spawnFleet(network, graph, 120);
      set({ vehicles: [...vehicles, ...extra], weather: "night", speed: 1.25 });
    },

    triggerEmergency: () => {
      const { network, graph, vehicles } = get();
      const ambulance = spawnEmergency(network, graph);
      if (!ambulance) return;
      set({
        vehicles: [...vehicles, ambulance],
        emergencyCorridor: ambulance.path,
        focusTarget: { ...ambulance.position },
        selection: { type: "vehicle", id: ambulance.id },
      });
    },

    runOptimization: () => {
      set({
        quantum: startQuantumOptimization(),
        showQuantum: true,
        greenWaveActive: false,
      });
    },

    select: (selection) => {
      const { network, vehicles } = get();
      let focusTarget: SimState["focusTarget"] = null;
      if (selection.type === "vehicle" && selection.id) {
        const v = vehicles.find((x) => x.id === selection.id);
        if (v) focusTarget = { ...v.position };
      } else if (selection.type === "signal" && selection.id) {
        const s = network.signals[selection.id];
        if (s) focusTarget = { x: s.position.x, y: 2, z: s.position.z };
      } else if (selection.type === "building" && selection.id) {
        const b = network.buildings.find((x) => x.id === selection.id);
        if (b) focusTarget = { ...b.position };
      }
      set({ selection, focusTarget });
    },

    setFocus: (focusTarget) => set({ focusTarget }),
    toggleHeatmap: () => set((s) => ({ showHeatmap: !s.showHeatmap })),
    togglePredictions: () => set((s) => ({ showPredictions: !s.showPredictions })),
    toggleQuantum: () => set((s) => ({ showQuantum: !s.showQuantum })),
  };
});

// Keep spawnVehicle available for UI hooks
export { spawnVehicle };
