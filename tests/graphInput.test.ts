import { describe, expect, it } from "vitest";
import { ALGORITHMS, getAlgorithmById } from "@/lib/algorithms";
import { decodeGraph, encodeGraph, graphRuleOf, graphToText, parseGraphText, randomGraph } from "@/lib/graphInput";
import { decodeVisualizerState, encodeVisualizerState } from "@/lib/visualizerUrl";

const GRAPH_ALGORITHMS = ["bfs", "dfs", "kruskal-dsu", "topological-sort", "bellman-ford"];

describe("typing a graph", () => {
  it("covers every graph algorithm on the site", () => {
    expect(ALGORITHMS.filter((a) => a.category === "graph").map((a) => a.id).sort()).toEqual([...GRAPH_ALGORITHMS].sort());
    for (const id of GRAPH_ALGORITHMS) expect(getAlgorithmById(id)!.defaultGraph, id).toBeDefined();
  });

  it("reads one edge per line, with weights where they matter", () => {
    const { graph } = parseGraphText("A B 4\n\n  B, C -2 \nD", "bellman-ford");
    expect(graph!.edges).toEqual([{ from: "A", to: "B", weight: 4 }, { from: "B", to: "C", weight: -2 }]);
    expect(graph!.nodes.map((n) => n.id)).toEqual(["A", "B", "C", "D"]);
    expect(graph!.directed).toBe(true);
  });

  it.each([
    ["bfs", "", "ít nhất 2 đỉnh"],
    ["bfs", "A B\nB A", "bị lặp"],
    ["bfs", "A A", "chính nó"],
    ["bfs", "A B 3", "không dùng trọng số"],
    ["bfs", "A B\nA <img>", "Dòng 2"],
    ["kruskal-dsu", "A B x", "phải là số nguyên"],
    ["bfs", "ABCDEFGHIJKL".split("").map((c) => `${c} Z`).join("\n"), "Tối đa 10 đỉnh"],
  ])("explains what is wrong: %s %j", (id, text, message) => {
    expect(parseGraphText(text, id).error).toContain(message);
  });

  it("allows A B and B A in a directed graph", () => {
    expect(parseGraphText("A B 1\nB A 2", "bellman-ford").error).toBeUndefined();
  });

  it.each(GRAPH_ALGORITHMS)("%s: samples and random graphs survive text and URL, and run", (id) => {
    const algorithm = getAlgorithmById(id)!;
    for (const graph of [algorithm.defaultGraph!, ...Array.from({ length: 30 }, () => randomGraph(id))]) {
      expect(parseGraphText(graphToText(graph), id).graph!.edges).toEqual(graph.edges);
      expect(encodeURIComponent(encodeGraph(graph))).toBe(encodeGraph(graph));
      expect(decodeGraph(encodeGraph(graph), id)!.edges).toEqual(graph.edges);
      expect(algorithm.generateSteps({ graph }).length).toBeGreaterThan(1);
    }
  });

  it("keeps every node inside the canvas and apart from the others", () => {
    for (let i = 0; i < 60; i++) {
      const { nodes } = randomGraph(GRAPH_ALGORITHMS[i % 5]);
      nodes.forEach((a, n) => {
        expect(a.x).toBeGreaterThanOrEqual(24);
        expect(a.x).toBeLessThanOrEqual(576);
        expect(a.y).toBeGreaterThanOrEqual(24);
        expect(a.y).toBeLessThanOrEqual(300);
        for (const b of nodes.slice(n + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(42);
      });
    }
  });
});

describe("sharing a graph", () => {
  const bellman = getAlgorithmById("bellman-ford")!;

  it("round-trips the graph, start node and step", () => {
    const { graph } = parseGraphText("A B 4\nB C -2", "bellman-ford");
    const query = encodeVisualizerState(bellman, { graph, startNode: "B", step: 3 });
    expect(query).toBe("g=A.B.4_B.C.-2&s=B&step=4");
    expect(decodeVisualizerState(bellman, query)).toMatchObject({ startNode: "B", step: 3, graph: { edges: graph!.edges } });
  });

  it("writes nothing for the sample graph and ignores junk", () => {
    expect(encodeVisualizerState(bellman, { graph: bellman.defaultGraph, startNode: "S", step: 0 })).toBe("");
    const junk = decodeVisualizerState(bellman, "g=A.B.zzz&s=Q");
    expect(junk.graph).toBeUndefined();
    expect(junk.startNode).toBeUndefined();
  });

  it("only applies to algorithms that take a graph", () => {
    expect(graphRuleOf("quick-sort")).toBeNull();
    expect(decodeVisualizerState(getAlgorithmById("quick-sort")!, "g=A.B").graph).toBeUndefined();
  });
});
