/** Core simulation domain types for QGreenWave AI */

export type Vec2 = { x: number; z: number };
export type Vec3 = { x: number; y: number; z: number };

export type VehicleType =
  | "sedan"
  | "suv"
  | "bike"
  | "truck"
  | "bus"
  | "taxi"
  | "ambulance"
  | "police"
  | "fire";

export type SignalPhase = "red" | "yellow" | "green";
export type WeatherMode = "sunny" | "cloudy" | "rain" | "fog" | "night";
export type CameraMode = "isometric" | "drone" | "free";
export type BuildingKind =
  | "residential"
  | "office"
  | "hospital"
  | "school"
  | "itpark"
  | "parking"
  | "metro"
  | "commercial";

export interface RoadNode {
  id: string;
  position: Vec2;
  connectedEdges: string[];
  isIntersection: boolean;
  signalId?: string;
}

export interface RoadEdge {
  id: string;
  from: string;
  to: string;
  lanes: number;
  speedLimit: number;
  length: number;
  points: Vec2[];
  bidirectional: boolean;
  isHighway?: boolean;
  congestion: number;
}

export interface TrafficSignal {
  id: string;
  nodeId: string;
  position: Vec2;
  phase: SignalPhase;
  countdown: number;
  cycleGreen: number;
  cycleYellow: number;
  cycleRed: number;
  queueLength: number;
  greenWaveOffset: number;
  optimized: boolean;
}

export interface Vehicle {
  id: string;
  type: VehicleType;
  position: Vec3;
  rotation: number;
  speed: number;
  maxSpeed: number;
  acceleration: number;
  braking: number;
  lane: number;
  path: string[];
  pathIndex: number;
  progress: number;
  origin: string;
  destination: string;
  eta: number;
  waitingTime: number;
  fuel: number;
  color: string;
  indicator: "none" | "left" | "right";
  isEmergency: boolean;
  targetSpeed: number;
}

export interface Building {
  id: string;
  kind: BuildingKind;
  position: Vec3;
  size: Vec3;
  rotation: number;
  name: string;
  floors: number;
}

export interface CityLandmark {
  id: string;
  kind: "tree" | "lamp" | "billboard" | "crosswalk";
  position: Vec3;
  rotation: number;
  scale: number;
}

export interface RoadNetwork {
  nodes: Record<string, RoadNode>;
  edges: Record<string, RoadEdge>;
  signals: Record<string, TrafficSignal>;
  buildings: Building[];
  landmarks: CityLandmark[];
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export interface SimulationMetrics {
  vehicleCount: number;
  averageSpeed: number;
  averageDelay: number;
  queueLength: number;
  travelTime: number;
  fuelConsumption: number;
  co2Emission: number;
  optimizationScore: number;
  trafficDensity: number;
  signalEfficiency: number;
}

export interface QuantumState {
  stage: "idle" | "traffic" | "qubo" | "hamiltonian" | "qaoa" | "bitstring" | "optimized";
  energy: number;
  progress: number;
  bestBitstring: string;
  particleCount: number;
}

export interface PredictionLayer {
  densityMap: number[];
  congestionMap: number[];
  waitTimeMap: number[];
  co2Map: number[];
  ghostVehicles: Array<{
    id: string;
    position: Vec3;
    rotation: number;
  }>;
}

export interface SelectionState {
  type: "vehicle" | "signal" | "building" | null;
  id: string | null;
}

export const VEHICLE_COLORS: Record<VehicleType, string[]> = {
  sedan: ["#3b82f6", "#64748b", "#1e293b", "#f8fafc", "#ef4444"],
  suv: ["#0f172a", "#334155", "#22c55e", "#78716c"],
  bike: ["#f59e0b", "#ef4444", "#06b6d4", "#000000"],
  truck: ["#78716c", "#57534e", "#a8a29e"],
  bus: ["#fbbf24", "#16a34a", "#2563eb"],
  taxi: ["#facc15", "#eab308"],
  ambulance: ["#ffffff"],
  police: ["#1e3a8a"],
  fire: ["#dc2626"],
};

export const VEHICLE_SPECS: Record<
  VehicleType,
  { maxSpeed: number; acceleration: number; braking: number; length: number; width: number; height: number }
> = {
  sedan: { maxSpeed: 14, acceleration: 4.2, braking: 8, length: 4.2, width: 1.8, height: 1.45 },
  suv: { maxSpeed: 12, acceleration: 3.6, braking: 7.5, length: 4.8, width: 2.0, height: 1.8 },
  bike: { maxSpeed: 16, acceleration: 6, braking: 10, length: 2.0, width: 0.7, height: 1.2 },
  truck: { maxSpeed: 10, acceleration: 2.2, braking: 5, length: 7.5, width: 2.4, height: 3.0 },
  bus: { maxSpeed: 9, acceleration: 2.0, braking: 5.5, length: 10, width: 2.5, height: 3.2 },
  taxi: { maxSpeed: 14, acceleration: 4.5, braking: 8.5, length: 4.2, width: 1.8, height: 1.5 },
  ambulance: { maxSpeed: 18, acceleration: 5.5, braking: 9, length: 5.5, width: 2.2, height: 2.4 },
  police: { maxSpeed: 17, acceleration: 5.2, braking: 9, length: 4.6, width: 1.9, height: 1.6 },
  fire: { maxSpeed: 15, acceleration: 3.8, braking: 7, length: 8.5, width: 2.5, height: 3.0 },
};
