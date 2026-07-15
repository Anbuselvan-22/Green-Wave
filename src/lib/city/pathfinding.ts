import Graph from "graphology";
import { bidirectional } from "graphology-shortest-path/dijkstra";
import type { RoadNetwork } from "../types";

export function buildGraph(network: RoadNetwork): Graph {
  const graph = new Graph({ type: "directed", multi: false });

  Object.values(network.nodes).forEach((node) => {
    graph.addNode(node.id, { x: node.position.x, z: node.position.z });
  });

  Object.values(network.edges).forEach((edge) => {
    if (!graph.hasNode(edge.from) || !graph.hasNode(edge.to)) return;
    const weight = edge.length * (1 + edge.congestion * 2);
    if (graph.hasEdge(edge.from, edge.to)) {
      graph.setEdgeAttribute(edge.from, edge.to, "weight", weight);
    } else {
      graph.addEdge(edge.from, edge.to, { weight, edgeId: edge.id });
    }
  });

  return graph;
}

export function shortestPath(graph: Graph, from: string, to: string): string[] {
  if (from === to) return [from];
  try {
    const path = bidirectional(graph, from, to);
    return path ?? [];
  } catch {
    return [];
  }
}

export function pathLength(network: RoadNetwork, path: string[]): number {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const edge = network.edges[`e-${path[i]}-${path[i + 1]}`];
    if (edge) total += edge.length;
  }
  return total;
}
