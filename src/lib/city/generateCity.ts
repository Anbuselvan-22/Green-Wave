import type { RoadEdge, RoadNetwork, RoadNode, TrafficSignal, Vec2, Building, CityLandmark } from "../types";

const GRID = 8;
const SPACING = 28;

function id(prefix: string, ...parts: (string | number)[]) {
  return `${prefix}-${parts.join("-")}`;
}

function dist(a: Vec2, b: Vec2) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function lerp(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
}

function subsampleEdge(from: Vec2, to: Vec2, segments = 8): Vec2[] {
  const points: Vec2[] = [];
  for (let i = 0; i <= segments; i++) points.push(lerp(from, to, i / segments));
  return points;
}

function buildingName(kind: Building["kind"], i: number) {
  const names: Record<Building["kind"], string[]> = {
    residential: ["Harbor Residences", "Skyline Apartments", "Cedar Court", "Lotus Towers"],
    office: ["Aether Tower", "Orbit Center", "Nova HQ", "Pulse Plaza"],
    hospital: ["Unity Medical Center", "GreenWave Hospital"],
    school: ["Quantum Academy", "Civic STEM School"],
    itpark: ["Synapse IT Park", "Photon Tech Campus"],
    parking: ["Central Parking", "Grid Deck P1"],
    metro: ["Metro Hub North", "Metro Exchange"],
    commercial: ["Aurora Mall", "Nexus Market", "Civic Arcade"],
  };
  const list = names[kind];
  return list[i % list.length];
}

/** Procedural Manhattan-like smart city with diagonals, highways, and roundabout. */
export function generateCityNetwork(seed = 42): RoadNetwork {
  const rand = mulberry32(seed);
  const nodes: Record<string, RoadNode> = {};
  const edges: Record<string, RoadEdge> = {};
  const signals: Record<string, TrafficSignal> = {};
  const buildings: Building[] = [];
  const landmarks: CityLandmark[] = [];

  const offset = ((GRID - 1) * SPACING) / 2;

  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const nid = id("n", r, c);
      const position = { x: c * SPACING - offset, z: r * SPACING - offset };
      const isIntersection = true;
      nodes[nid] = { id: nid, position, connectedEdges: [], isIntersection };
    }
  }

  // Grid edges
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const from = id("n", r, c);
      if (c + 1 < GRID) addBidirectional(from, id("n", r, c + 1), 2, 12, false);
      if (r + 1 < GRID) addBidirectional(from, id("n", r + 1, c), 2, 12, false);
    }
  }

  // Diagonals for visual interest
  addBidirectional(id("n", 1, 1), id("n", 2, 3), 2, 13, false);
  addBidirectional(id("n", 4, 2), id("n", 6, 4), 2, 13, false);
  addBidirectional(id("n", 2, 5), id("n", 4, 6), 2, 13, false);

  // Highway ring (outer)
  const ring: string[] = [];
  for (let c = 0; c < GRID; c++) ring.push(id("n", 0, c));
  for (let r = 1; r < GRID; r++) ring.push(id("n", r, GRID - 1));
  for (let c = GRID - 2; c >= 0; c--) ring.push(id("n", GRID - 1, c));
  for (let r = GRID - 2; r >= 1; r--) ring.push(id("n", r, 0));
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    if (!edgeExists(a, b)) addBidirectional(a, b, 3, 18, true);
  }

  // Roundabout near center
  const cx = 0;
  const cz = 0;
  const radius = 10;
  const roundNodes: string[] = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const nid = id("round", i);
    nodes[nid] = {
      id: nid,
      position: { x: cx + Math.cos(angle) * radius, z: cz + Math.sin(angle) * radius },
      connectedEdges: [],
      isIntersection: false,
    };
    roundNodes.push(nid);
  }
  for (let i = 0; i < roundNodes.length; i++) {
    addUnidirectional(roundNodes[i], roundNodes[(i + 1) % roundNodes.length], 2, 11, false);
  }
  // Connect roundabout to nearest grid nodes
  const attach = [id("n", 3, 3), id("n", 3, 4), id("n", 4, 3), id("n", 4, 4)];
  attach.forEach((nid, i) => {
    addBidirectional(nid, roundNodes[i * 2], 2, 11, false);
  });

  // Signals at major intersections
  Object.values(nodes).forEach((node) => {
    if (!node.isIntersection) return;
    if (node.connectedEdges.length < 3) return;
    const sid = id("sig", node.id);
    const phaseRoll = rand();
    const phase = phaseRoll < 0.34 ? "green" : phaseRoll < 0.55 ? "yellow" : "red";
    signals[sid] = {
      id: sid,
      nodeId: node.id,
      position: { ...node.position },
      phase,
      countdown: 8 + Math.floor(rand() * 12),
      cycleGreen: 14,
      cycleYellow: 3,
      cycleRed: 12,
      queueLength: Math.floor(rand() * 4),
      greenWaveOffset: 0,
      optimized: false,
    };
    node.signalId = sid;
  });

  // Buildings in blocks
  let bIdx = 0;
  for (let r = 0; r < GRID - 1; r++) {
    for (let c = 0; c < GRID - 1; c++) {
      const blockX = c * SPACING - offset + SPACING / 2;
      const blockZ = r * SPACING - offset + SPACING / 2;
      const kind = pickBuildingKind(r, c, rand);
      const floors = kind === "residential" ? 4 + Math.floor(rand() * 8) : kind === "office" || kind === "itpark" ? 8 + Math.floor(rand() * 14) : 2 + Math.floor(rand() * 4);
      const width = 6 + rand() * 6;
      const depth = 6 + rand() * 6;
      const height = floors * 3.2;
      buildings.push({
        id: id("b", bIdx++),
        kind,
        position: { x: blockX + (rand() - 0.5) * 4, y: height / 2, z: blockZ + (rand() - 0.5) * 4 },
        size: { x: width, y: height, z: depth },
        rotation: (Math.floor(rand() * 4) * Math.PI) / 2,
        name: buildingName(kind, bIdx),
        floors,
      });

      // Corner trees / lamps
      for (let t = 0; t < 3; t++) {
        landmarks.push({
          id: id("lm", landmarks.length),
          kind: rand() > 0.4 ? "tree" : "lamp",
          position: {
            x: blockX + (rand() - 0.5) * 18,
            y: 0,
            z: blockZ + (rand() - 0.5) * 18,
          },
          rotation: rand() * Math.PI * 2,
          scale: 0.8 + rand() * 0.6,
        });
      }
    }
  }

  // Street billboards along highways
  Object.values(edges).forEach((edge, i) => {
    if (!edge.isHighway || i % 5 !== 0) return;
    const mid = edge.points[Math.floor(edge.points.length / 2)];
    landmarks.push({
      id: id("bb", i),
      kind: "billboard",
      position: { x: mid.x + 4, y: 4, z: mid.z + 4 },
      rotation: 0,
      scale: 1,
    });
  });

  // Crosswalks near signals
  Object.values(signals).forEach((sig, i) => {
    if (i % 2 !== 0) return;
    landmarks.push({
      id: id("cw", i),
      kind: "crosswalk",
      position: { x: sig.position.x, y: 0.02, z: sig.position.z + 5 },
      rotation: 0,
      scale: 1,
    });
  });

  const positions = Object.values(nodes).map((n) => n.position);
  const xs = positions.map((p) => p.x);
  const zs = positions.map((p) => p.z);

  return {
    nodes,
    edges,
    signals,
    buildings,
    landmarks,
    bounds: {
      minX: Math.min(...xs) - 20,
      maxX: Math.max(...xs) + 20,
      minZ: Math.min(...zs) - 20,
      maxZ: Math.max(...zs) + 20,
    },
  };

  function edgeExists(a: string, b: string) {
    return Object.values(edges).some(
      (e) => (e.from === a && e.to === b) || (e.from === b && e.to === a)
    );
  }

  function addBidirectional(from: string, to: string, lanes: number, speed: number, highway: boolean) {
    addUnidirectional(from, to, lanes, speed, highway);
    addUnidirectional(to, from, lanes, speed, highway);
  }

  function addUnidirectional(from: string, to: string, lanes: number, speed: number, highway: boolean) {
    const a = nodes[from];
    const b = nodes[to];
    if (!a || !b) return;
    const eid = id("e", from, to);
    if (edges[eid]) return;
    const length = dist(a.position, b.position);
    const edge: RoadEdge = {
      id: eid,
      from,
      to,
      lanes,
      speedLimit: speed,
      length,
      points: subsampleEdge(a.position, b.position, Math.max(4, Math.floor(length / 4))),
      bidirectional: true,
      isHighway: highway,
      congestion: rand() * 0.25,
    };
    edges[eid] = edge;
    a.connectedEdges.push(eid);
  }
}

function pickBuildingKind(r: number, c: number, rand: () => number): Building["kind"] {
  if (r === 3 && c === 3) return "hospital";
  if (r === 1 && c === 5) return "school";
  if (r === 5 && c === 2) return "itpark";
  if (r === 2 && c === 2) return "metro";
  if (r === 4 && c === 5) return "parking";
  const roll = rand();
  if (roll < 0.35) return "residential";
  if (roll < 0.55) return "office";
  if (roll < 0.75) return "commercial";
  return "residential";
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getNodeList(network: RoadNetwork): RoadNode[] {
  return Object.values(network.nodes);
}

export function getEdgeBetween(network: RoadNetwork, from: string, to: string): RoadEdge | undefined {
  return network.edges[id("e", from, to)];
}
