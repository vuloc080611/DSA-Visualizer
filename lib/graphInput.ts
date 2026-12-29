import type { GraphData, GraphEdge, GraphNode } from "@/lib/types";

export const MAX_NODES = 10;
export const MAX_EDGES = 20;

interface GraphRule {
  directed: boolean;
  weighted: boolean;
  hasStart: boolean;
}

const RULES: Record<string, GraphRule> = {
  bfs: { directed: false, weighted: false, hasStart: true },
  dfs: { directed: false, weighted: false, hasStart: true },
  "kruskal-dsu": { directed: false, weighted: true, hasStart: false },
  "topological-sort": { directed: true, weighted: false, hasStart: false },
  "bellman-ford": { directed: true, weighted: true, hasStart: true },
};

/** null when the algorithm does not take a graph. */
export const graphRuleOf = (algorithmId: string): GraphRule | null => RULES[algorithmId] ?? null;

type ParseResult = { graph: GraphData; error?: undefined } | { graph?: undefined; error: string };

const NODE_NAME = /^[A-Za-z0-9]{1,5}$/;

/** Checks a list of nodes and edges and places the nodes on the canvas. */
function buildGraph(names: string[], edges: GraphEdge[], rule: GraphRule): ParseResult {
  if (names.length < 2) return { error: "Cần ít nhất 2 đỉnh. Mỗi dòng là một cạnh, ví dụ: A B" };
  if (names.length > MAX_NODES) return { error: `Tối đa ${MAX_NODES} đỉnh để hình còn dễ nhìn (bạn đang có ${names.length}).` };
  if (edges.length > MAX_EDGES) return { error: `Tối đa ${MAX_EDGES} cạnh (bạn đang có ${edges.length}).` };

  const seen = new Set<string>();
  for (const { from, to } of edges) {
    const key = rule.directed || from < to ? `${from} ${to}` : `${to} ${from}`;
    if (seen.has(key)) return { error: `Cạnh ${from} ${to} bị lặp.` };
    seen.add(key);
  }

  return { graph: { nodes: placeNodes(names, edges, rule), edges, directed: rule.directed } };
}

/** One edge per line: `A B`, or `A B 4` when the algorithm uses weights. A lone name is an isolated node. */
export function parseGraphText(text: string, algorithmId: string): ParseResult {
  const rule = graphRuleOf(algorithmId);
  if (!rule) return { error: "Thuật toán này không nhận đồ thị." };

  const names: string[] = [];
  const edges: GraphEdge[] = [];
  const lines = text.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].trim().split(/[\s,;]+/).filter(Boolean);
    if (parts.length === 0) continue;
    const fail = (message: string): ParseResult => ({ error: `Dòng ${i + 1}: ${message}` });

    const badName = parts.slice(0, 2).find((name) => !NODE_NAME.test(name));
    if (badName) return fail(`tên đỉnh "${badName.slice(0, 12)}" chỉ được gồm 1 đến 5 chữ cái không dấu hoặc chữ số.`);
    if (parts.length > (rule.weighted ? 3 : 2)) {
      return fail(rule.weighted ? "mỗi dòng là: đỉnh đầu, đỉnh cuối, trọng số." : "thuật toán này không dùng trọng số, chỉ cần hai đỉnh.");
    }

    for (const name of parts.slice(0, 2)) if (!names.includes(name)) names.push(name);
    if (parts.length === 1) continue;
    if (parts[0] === parts[1]) return fail(`cạnh ${parts[0]} ${parts[1]} nối một đỉnh với chính nó.`);

    const edge: GraphEdge = { from: parts[0], to: parts[1] };
    if (rule.weighted) {
      const raw = parts[2] ?? "1";
      if (!/^-?\d{1,3}$/.test(raw)) return fail(`trọng số "${raw.slice(0, 12)}" phải là số nguyên từ -999 đến 999.`);
      edge.weight = Number(raw);
    }
    edges.push(edge);
  }

  return buildGraph(names, edges, rule);
}

export function graphToText(graph: GraphData): string {
  const linked = new Set(graph.edges.flatMap((e) => [e.from, e.to]));
  return [
    ...graph.edges.map((e) => [e.from, e.to, e.weight].filter((v) => v !== undefined).join(" ")),
    ...graph.nodes.filter((n) => !linked.has(n.id)).map((n) => n.id),
  ].join("\n");
}

/** `A.B.4_B.C.-2`: the same lines as the text form, in characters that survive a URL untouched. */
export const encodeGraph = (graph: GraphData) => graphToText(graph).replace(/ /g, ".").replace(/\n/g, "_");

export function decodeGraph(raw: string, algorithmId: string): GraphData | undefined {
  if (raw.length > 400) return undefined;
  return parseGraphText(raw.replace(/_/g, "\n").replace(/\./g, " "), algorithmId).graph;
}

export function randomGraph(algorithmId: string): GraphData {
  const rule = graphRuleOf(algorithmId) ?? RULES.bfs;
  const names = "ABCDEFGH".slice(0, 6 + Math.floor(Math.random() * 3)).split("");
  const pick = (n: number) => Math.floor(Math.random() * n);
  // Every node hangs off an earlier one, so the graph is connected and, when directed, acyclic.
  const pairs = names.slice(1).map((name, i) => [names[pick(i + 1)], name]);
  for (let tries = 0; tries < 40 && pairs.length < names.length + 2; tries++) {
    const [i, j] = [pick(names.length), pick(names.length)].sort((a, b) => a - b);
    if (i !== j && !pairs.some(([a, b]) => a === names[i] && b === names[j])) pairs.push([names[i], names[j]]);
  }
  const edges = pairs.map(([from, to]) => ({
    from,
    to,
    ...(rule.weighted && { weight: algorithmId === "bellman-ford" ? pick(12) - 3 : 1 + pick(12) }),
  }));
  return { nodes: placeNodes(names, edges, rule), edges, directed: rule.directed };
}

function placeNodes(names: string[], edges: GraphEdge[], rule: GraphRule): GraphNode[] {
  const layers = rule.directed ? layersOf(names, edges) : null;
  if (layers) {
    return names.map((name) => {
      const column = layers.findIndex((layer) => layer.includes(name));
      const layer = layers[column];
      return {
        id: name,
        label: name,
        x: Math.round(70 + (460 * column) / Math.max(1, layers.length - 1)),
        // Alternate columns shift a little so an edge does not run straight through a node between its ends.
        y: Math.round((300 * (layer.indexOf(name) + 1)) / (layer.length + 1)) + (column % 2 ? 22 : -8),
      };
    });
  }
  return names.map((name, i) => {
    const angle = (2 * Math.PI * i) / names.length - Math.PI / 2;
    return {
      id: name,
      label: name,
      x: Math.round(300 + 215 * Math.cos(angle)),
      y: Math.round(155 + 115 * Math.sin(angle)),
    };
  });
}

/** Longest-path layers, left to right; null when the graph has a cycle. */
function layersOf(names: string[], edges: GraphEdge[]): string[][] | null {
  const depth = new Map(names.map((name) => [name, 0]));
  for (let pass = 0; pass <= names.length; pass++) {
    let changed = false;
    for (const { from, to } of edges) {
      if (depth.get(to)! <= depth.get(from)!) {
        depth.set(to, depth.get(from)! + 1);
        changed = true;
      }
    }
    if (!changed) {
      const layers: string[][] = [];
      for (const name of names) (layers[depth.get(name)!] ??= []).push(name);
      return layers;
    }
  }
  return null;
}
