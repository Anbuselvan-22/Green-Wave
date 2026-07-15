import type Graph from "graphology";
import { shortestPath } from "../city/pathfinding";
import type { RoadNetwork, Vehicle, VehicleType, Vec3 } from "../types";
import { VEHICLE_COLORS, VEHICLE_SPECS } from "../types";
import { signalAllowsPassage } from "./signals";

let vehicleSeq = 0;

function pickColor(type: VehicleType) {
  const palette = VEHICLE_COLORS[type];
  return palette[Math.floor(Math.random() * palette.length)];
}

function randomType(preferEmergency = false): VehicleType {
  if (preferEmergency) {
    const emerg: VehicleType[] = ["ambulance", "police", "fire"];
    return emerg[Math.floor(Math.random() * emerg.length)];
  }
  const roll = Math.random();
  if (roll < 0.45) return "sedan";
  if (roll < 0.6) return "suv";
  if (roll < 0.72) return "taxi";
  if (roll < 0.82) return "bike";
  if (roll < 0.9) return "truck";
  if (roll < 0.97) return "bus";
  return "police";
}

export function spawnVehicle(
  network: RoadNetwork,
  graph: Graph,
  forcedType?: VehicleType
): Vehicle | null {
  const nodes = Object.keys(network.nodes);
  if (nodes.length < 2) return null;

  let origin = nodes[Math.floor(Math.random() * nodes.length)];
  let destination = nodes[Math.floor(Math.random() * nodes.length)];
  let attempts = 0;
  let path: string[] = [];

  while (attempts < 12) {
    if (origin !== destination) {
      path = shortestPath(graph, origin, destination);
      if (path.length >= 2) break;
    }
    origin = nodes[Math.floor(Math.random() * nodes.length)];
    destination = nodes[Math.floor(Math.random() * nodes.length)];
    attempts++;
  }
  if (path.length < 2) return null;

  const type = forcedType ?? randomType();
  const specs = VEHICLE_SPECS[type];
  const start = network.nodes[path[0]].position;

  return {
    id: `v-${++vehicleSeq}`,
    type,
    position: { x: start.x, y: 0.35, z: start.z },
    rotation: 0,
    speed: 0,
    maxSpeed: specs.maxSpeed * (0.85 + Math.random() * 0.3),
    acceleration: specs.acceleration,
    braking: specs.braking,
    lane: Math.floor(Math.random() * 2),
    path,
    pathIndex: 0,
    progress: 0,
    origin: path[0],
    destination: path[path.length - 1],
    eta: 0,
    waitingTime: 0,
    fuel: 40 + Math.random() * 60,
    color: pickColor(type),
    indicator: "none",
    isEmergency: type === "ambulance" || type === "police" || type === "fire",
    targetSpeed: specs.maxSpeed,
  };
}

export function spawnFleet(
  network: RoadNetwork,
  graph: Graph,
  count: number
): Vehicle[] {
  const fleet: Vehicle[] = [];
  for (let i = 0; i < count; i++) {
    const v = spawnVehicle(network, graph);
    if (v) fleet.push(v);
  }
  return fleet;
}

function edgeBetween(network: RoadNetwork, a: string, b: string) {
  return network.edges[`e-${a}-${b}`];
}

function getAheadVehicle(
  self: Vehicle,
  vehicles: Vehicle[],
  threshold = 8
): Vehicle | null {
  let closest: Vehicle | null = null;
  let closestDist = threshold;

  for (const other of vehicles) {
    if (other.id === self.id) continue;
    if (other.pathIndex !== self.pathIndex && other.path[other.pathIndex] !== self.path[self.pathIndex]) {
      // same corridor check via proximity
    }
    const dx = other.position.x - self.position.x;
    const dz = other.position.z - self.position.z;
    const d = Math.hypot(dx, dz);
    if (d >= closestDist) continue;

    // roughly same heading
    const heading = Math.atan2(dz, dx);
    const diff = Math.abs(((heading - self.rotation + Math.PI) % (Math.PI * 2)) - Math.PI);
    if (diff > Math.PI / 2.5) continue;
    closest = other;
    closestDist = d;
  }
  return closest;
}

export function tickVehicles(
  vehicles: Vehicle[],
  network: RoadNetwork,
  graph: Graph,
  dt: number
): Vehicle[] {
  const result: Vehicle[] = [];

  for (const vehicle of vehicles) {
    const v = { ...vehicle, position: { ...vehicle.position } };

    if (v.pathIndex >= v.path.length - 1) {
      // Respawn completed trip
      const fresh = spawnVehicle(network, graph, v.isEmergency ? v.type : undefined);
      if (fresh) {
        fresh.id = v.id;
        result.push(fresh);
      }
      continue;
    }

    const fromId = v.path[v.pathIndex];
    const toId = v.path[v.pathIndex + 1];
    const edge = edgeBetween(network, fromId, toId);
    if (!edge) {
      result.push(v);
      continue;
    }

    const approachingNode = toId;
    const nearIntersection = v.progress > 0.72;
    const canPass = !nearIntersection || signalAllowsPassage(network, approachingNode, v.isEmergency);

    const speedLimit = edge.speedLimit * (v.isEmergency ? 1.25 : 1);
    let target = Math.min(v.maxSpeed, speedLimit);

    const ahead = getAheadVehicle(v, vehicles, v.isEmergency ? 10 : 7);
    if (ahead) {
      const gap = Math.hypot(ahead.position.x - v.position.x, ahead.position.z - v.position.z);
      if (gap < 4.5) target = Math.min(target, ahead.speed * 0.6);
      if (gap < 2.8) target = 0;
    }

    if (!canPass) {
      target = 0;
      v.waitingTime += dt;
      if (network.nodes[approachingNode]?.signalId) {
        // soft stop before stop line
        if (v.progress > 0.82) v.progress = Math.min(v.progress, 0.85);
      }
    } else {
      v.waitingTime = Math.max(0, v.waitingTime - dt * 0.25);
    }

    // Lane indication before turns
    if (v.pathIndex < v.path.length - 2 && v.progress > 0.55) {
      const next = v.path[v.pathIndex + 2];
      const cur = network.nodes[toId]?.position;
      const nxt = network.nodes[next]?.position;
      const prev = network.nodes[fromId]?.position;
      if (cur && nxt && prev) {
        const ax = cur.x - prev.x;
        const az = cur.z - prev.z;
        const bx = nxt.x - cur.x;
        const bz = nxt.z - cur.z;
        const cross = ax * bz - az * bx;
        v.indicator = Math.abs(cross) < 0.5 ? "none" : cross > 0 ? "left" : "right";
      }
    } else {
      v.indicator = "none";
    }

    v.targetSpeed = target;
    if (v.speed < target) v.speed = Math.min(target, v.speed + v.acceleration * dt);
    else v.speed = Math.max(target, v.speed - v.braking * dt);

    const travel = (v.speed * dt) / Math.max(edge.length, 0.01);
    v.progress += travel;

    // Lateral lane offset
    const from = network.nodes[fromId].position;
    const to = network.nodes[toId].position;
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;
    const laneOffset = (v.lane - 0.5) * 2.2;

    const t = Math.min(1, v.progress);
    // Ease-in-out for natural accel feel on short segments
    const eased = t * t * (3 - 2 * t);
    v.position = {
      x: from.x + dx * eased + nx * laneOffset,
      y: 0.35,
      z: from.z + dz * eased + nz * laneOffset,
    } as Vec3;
    v.rotation = Math.atan2(dx, dz);

    v.fuel = Math.max(0, v.fuel - (0.002 + v.speed * 0.0008) * dt);
    v.eta = ((1 - v.progress) * edge.length + remainingPathLength(network, v)) / Math.max(v.speed, 1.5);

    if (v.progress >= 1) {
      v.pathIndex += 1;
      v.progress = 0;
      // occasional lane change
      if (Math.random() < 0.15 && edge.lanes > 1) {
        v.lane = (v.lane + 1) % edge.lanes;
      }
    }

    result.push(v);
  }

  return result;
}

function remainingPathLength(network: RoadNetwork, v: Vehicle): number {
  let total = 0;
  for (let i = v.pathIndex + 1; i < v.path.length - 1; i++) {
    const e = edgeBetween(network, v.path[i], v.path[i + 1]);
    if (e) total += e.length;
  }
  return total;
}

export function spawnEmergency(network: RoadNetwork, graph: Graph): Vehicle | null {
  return spawnVehicle(network, graph, "ambulance");
}
