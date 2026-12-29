import { describe, expect, it } from "vitest";
import { generateNQueensSteps } from "@/lib/algorithms/backtracking";
import { generateKadaneSteps, generateSlidingWindowSteps } from "@/lib/algorithms/array";
import { generateDp1DSteps, generateKnapsackSteps } from "@/lib/algorithms/dp";
import { generateKruskalSteps } from "@/lib/algorithms/dsu";
import { generateBellmanFordSteps, generateBFSSteps, generateDFSSteps } from "@/lib/algorithms/graph";
import { generateIntervalSchedulingSteps } from "@/lib/algorithms/greedy";
import { generateHashOpenAddressingSteps, generateHashTableSteps } from "@/lib/algorithms/hashTable";
import { generateMinHeapSteps } from "@/lib/algorithms/heapOperations";
import { generateKMPSteps } from "@/lib/algorithms/kmp";
import { generateLCSSteps } from "@/lib/algorithms/lcs";
import { generateLinearOpsSteps } from "@/lib/algorithms/linearOps";
import { generateReverseLinkedListSteps } from "@/lib/algorithms/linkedList";
import { generateAStarSteps, generateDijkstraSteps } from "@/lib/algorithms/pathfinding";
import { generateSegmentTreeSteps } from "@/lib/algorithms/segmentTree";
import { generateCountingSortSteps } from "@/lib/algorithms/sorting";
import { generateTopologicalSortSteps } from "@/lib/algorithms/topologicalSort";
import { generateBSTSteps, generateTreeTraversalSteps } from "@/lib/algorithms/tree";
import { generateTrieSteps } from "@/lib/algorithms/trie";
import type { GraphData, SegTreeNodeData, Step, TreeNodeData, TrieNodeData } from "@/lib/types";
import { seeded, subsets } from "./helpers";

// Every animation below is checked against a slow but obvious solution, on many random inputs.
const last = (steps: Step[]) => steps[steps.length - 1];
const rounds = Array.from({ length: 40 }, (_, i) => i + 1);
const values = (node?: TreeNodeData | null): number[] =>
  node ? [...values(node.left), node.value, ...values(node.right)] : [];

function graphOf(names: string[], edges: [string, string, number?][]): GraphData {
  return {
    nodes: names.map((id) => ({ id, label: id, x: 0, y: 0 })),
    edges: edges.map(([from, to, weight]) => ({ from, to, weight })),
  };
}

function randomGraph(seed: number, directed: boolean) {
  const random = seeded(seed);
  const names = "ABCDEFG".slice(0, random.int(3, 7)).split("");
  const edges: [string, string, number][] = [];
  for (const a of names) {
    for (const b of names) {
      if (a !== b && (directed || a < b) && random.int(0, 99) < 40) edges.push([a, b, random.int(1, 9)]);
    }
  }
  return { names, edges, graph: graphOf(names, edges) };
}

function reachable(start: string, edges: [string, string, number][]) {
  const seen = new Set([start]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const [a, b] of edges) {
      if (seen.has(a) !== seen.has(b)) {
        seen.add(a).add(b);
        grew = true;
      }
    }
  }
  return [...seen].sort();
}

describe("arrays", () => {
  it("counting sort keeps the learner's own values", () => {
    for (const seed of rounds) {
      const random = seeded(seed);
      const input = random.list(random.int(3, 20), 0, 99);
      const steps = generateCountingSortSteps(input);
      expect(steps[0].array).toEqual(input);
      expect(last(steps).array).toEqual([...input].sort((a, b) => a - b));
    }
  });

  it("Kadane and sliding window match brute force", () => {
    for (const seed of rounds) {
      const random = seeded(seed);
      const input = random.list(random.int(3, 12), -20, 20);

      const sums = input.flatMap((_, i) => input.slice(i).map((_, j) => input.slice(i, i + j + 1).reduce((a, b) => a + b)));
      expect(last(generateKadaneSteps(input)).extraInfo?.["Tổng lớn nhất (Max Sum)"]).toBe(Math.max(...sums));

      const maxima = input.slice(0, input.length - 2).map((_, i) => Math.max(...input.slice(i, i + 3)));
      expect(last(generateSlidingWindowSteps(input, 3)).extraInfo?.["Kết quả cuối cùng"]).toBe(`[${maxima.join(", ")}]`);
    }
  });
});

describe("graphs", () => {
  it.each([
    ["BFS", generateBFSSteps],
    ["DFS", generateDFSSteps],
  ])("%s visits exactly the nodes reachable from the start", (_name, generate) => {
    for (const seed of rounds) {
      const { names, edges, graph } = randomGraph(seed, false);
      for (const start of names) {
        const order = last(generate(graph, start)).traversalOrder!;
        expect(order[0]).toBe(start);
        expect(new Set(order).size).toBe(order.length);
        expect([...order].sort()).toEqual(reachable(start, edges));
      }
    }
  });

  it("BFS visits nodes in order of distance", () => {
    const graph = graphOf(["A", "B", "C", "D", "E"], [["A", "B"], ["B", "C"], ["A", "D"], ["D", "E"], ["E", "C"]]);
    expect(last(generateBFSSteps(graph, "A")).traversalOrder).toEqual(["A", "B", "D", "C", "E"]);
    expect(last(generateDFSSteps(graph, "A")).traversalOrder).toEqual(["A", "B", "C", "E", "D"]);
  });

  it("Kruskal finds the cheapest spanning tree, or says the graph is not connected", () => {
    for (const seed of rounds) {
      const { names, edges, graph } = randomGraph(seed, false);
      const final = last(generateKruskalSteps(graph));
      const spanning = subsets(edges.slice(0, 12)).filter(
        (tree) => tree.length === names.length - 1 && reachable(names[0], tree).length === names.length
      );
      if (edges.length > 12) continue;
      if (spanning.length === 0) {
        expect(final.description).toContain("không liên thông");
      } else {
        const cheapest = Math.min(...spanning.map((tree) => tree.reduce((sum, [, , w]) => sum + w, 0)));
        expect(final.mstWeight).toBe(cheapest);
      }
    }
  });

  it("topological sort respects every edge, or reports the cycle", () => {
    for (const seed of rounds) {
      const { names, edges, graph } = randomGraph(seed, true);
      const final = last(generateTopologicalSortSteps(graph));
      const order = final.topoOrder!;
      const acyclicEdges = edges.filter(([a, b]) => a < b);
      const dag = last(generateTopologicalSortSteps(graphOf(names, acyclicEdges))).topoOrder!;

      expect(dag).toHaveLength(names.length);
      for (const [a, b] of acyclicEdges) expect(dag.indexOf(a)).toBeLessThan(dag.indexOf(b));
      if (order.length < names.length) expect(final.description).toContain("CHU TRÌNH");
      else for (const [a, b] of edges) expect(order.indexOf(a)).toBeLessThan(order.indexOf(b));
    }
  });

  it("Bellman-Ford matches Floyd-Warshall with negative weights", () => {
    for (const seed of rounds) {
      const { names, edges } = randomGraph(seed, true);
      const random = seeded(seed + 1000);
      const weighted = edges.map(([a, b]) => [a, b, random.int(-3, 9)] as [string, string, number]);

      const dist = new Map(names.flatMap((a) => names.map((b) => [`${a}${b}`, a === b ? 0 : Infinity])));
      for (const [a, b, w] of weighted) dist.set(a + b, Math.min(dist.get(a + b)!, w));
      for (const k of names)
        for (const a of names)
          for (const b of names) dist.set(a + b, Math.min(dist.get(a + b)!, dist.get(a + k)! + dist.get(k + b)!));
      const start = names[0];
      const hasNegativeCycle = names.some((n) => dist.get(n + n)! < 0 && dist.get(start + n)! < Infinity);

      const final = last(generateBellmanFordSteps(graphOf(names, weighted), start));
      expect(final.extraInfo?.["Chu trình âm"]).toBe(hasNegativeCycle ? "Có" : "Không có");
      if (!hasNegativeCycle) {
        const expected = names.map((n) => `${n}:${dist.get(start + n) === Infinity ? "∞" : dist.get(start + n)}`);
        expect(final.extraInfo?.["Khoảng cách cuối"]).toBe(expected.join("  "));
      }
    }
  });

  it("Dijkstra and A* agree on random mazes and walk only through open cells", () => {
    for (const seed of rounds) {
      const random = seeded(seed);
      const [rows, cols] = [8, 10];
      const start: [number, number] = [0, 0];
      const end: [number, number] = [7, 9];
      const walls: [number, number][] = [];
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const isEndpoint = (r === 0 && c === 0) || (r === 7 && c === 9);
          if (!isEndpoint && random.int(0, 99) < 30) walls.push([r, c]);
        }
      const maze = { rows, cols, start, end, walls };
      const dijkstra = last(generateDijkstraSteps(maze));
      const aStar = last(generateAStarSteps(maze));

      expect(aStar.pathFound).toBe(dijkstra.pathFound);
      if (!dijkstra.pathFound) continue;
      expect(aStar.pathLength).toBe(dijkstra.pathLength);
      const blocked = new Set(walls.map(String));
      for (const path of [dijkstra.pathCells!, aStar.pathCells!]) {
        expect(path[0]).toEqual(start);
        expect(path[path.length - 1]).toEqual(end);
        path.forEach(([r, c], i) => {
          expect(blocked.has(`${r},${c}`)).toBe(false);
          if (i) expect(Math.abs(r - path[i - 1][0]) + Math.abs(c - path[i - 1][1])).toBe(1);
        });
      }
    }
  });
});

describe("trees and heaps", () => {
  it("BST keeps every value except the one it deletes", () => {
    for (const seed of rounds) {
      const random = seeded(seed);
      const input = random.list(random.int(3, 12), 1, 60);
      const unique = [...new Set(input)].sort((a, b) => a - b);
      const left = values(last(generateBSTSteps(input)).tree);
      expect(left).toHaveLength(unique.length - 1);
      expect(unique.filter((v) => left.includes(v))).toEqual(left);
    }
  });

  it("tree traversals: in-order is ascending, level-order starts at the root", () => {
    for (const seed of rounds) {
      const input = seeded(seed).list(8, 1, 60);
      const info = last(generateTreeTraversalSteps(input)).extraInfo!;
      const unique = [...new Set(input)].sort((a, b) => a - b);
      expect(info["In-Order (L-N-R)"]).toBe(unique.join(" → "));
      const levels = String(info["Level-Order (BFS)"]).split(" → ").map(Number);
      expect(levels[0]).toBe(input[0]);
      expect([...levels].sort((a, b) => a - b)).toEqual(unique);
    }
  });

  it("min-heap always has the parent no larger than its children, and extracts the minimum", () => {
    for (const seed of rounds) {
      const random = seeded(seed);
      const input = random.list(random.int(3, 9), 1, 60);
      const final = last(generateMinHeapSteps(input)).heapArray!;
      final.forEach((v, i) => i && expect(final[(i - 1) >> 1]).toBeLessThanOrEqual(v));
      const removedMin = [...input].sort((a, b) => a - b).slice(1);
      expect([...final].sort((a, b) => a - b)).toEqual(removedMin);
    }
  });

  it("segment tree holds the right sum at every node, before and after the update", () => {
    for (const seed of rounds) {
      const random = seeded(seed);
      const input = random.list(6, 0, 20);
      const steps = generateSegmentTreeSteps(input, [1, 4]);
      const answer = steps.find((s) => s.description.includes("KẾT QUẢ TRUY VẤN"))!;
      expect(answer.description).toContain(`= ${input.slice(1, 5).reduce((a, b) => a + b)}.`);

      const { segTree, segTreeArray } = last(steps);
      const check = (node?: SegTreeNodeData | null) => {
        if (!node) return;
        const [from, to] = node.range;
        expect(node.sum).toBe(segTreeArray!.slice(from, to + 1).reduce((a, b) => a + b));
        check(node.left);
        check(node.right);
      };
      check(segTree);
    }
  });

  it("trie stores exactly the given words", () => {
    const words = ["app", "apple", "apt", "bat", "ba"];
    const stored: string[] = [];
    const collect = (node: TrieNodeData, prefix: string) => {
      if (node.isEndOfWord) stored.push(prefix);
      Object.values(node.children).forEach((child) => collect(child, prefix + child.char));
    };
    collect(last(generateTrieSteps(words)).trie!, "");
    expect(stored.sort()).toEqual([...words].sort());
  });
});

describe("dynamic programming, strings, greedy, backtracking", () => {
  it("knapsack matches trying every subset", () => {
    for (const seed of rounds) {
      const random = seeded(seed);
      const items = Array.from({ length: 5 }, (_, i) => ({ id: i + 1, name: `Món ${i + 1}`, weight: random.int(1, 6), value: random.int(1, 9) }));
      const capacity = random.int(3, 12);
      const total = (list: typeof items, key: "weight" | "value") => list.reduce((sum, item) => sum + item[key], 0);
      const best = Math.max(...subsets(items).filter((s) => total(s, "weight") <= capacity).map((s) => total(s, "value")));

      const final = last(generateKnapsackSteps(items, capacity));
      const chosen = items.filter((item) => final.selectedItems!.includes(item.id));
      expect(final.totalValue).toBe(best);
      expect(total(chosen, "value")).toBe(best);
      expect(total(chosen, "weight")).toBeLessThanOrEqual(capacity);
    }
  });

  it("LCS returns a longest common subsequence", () => {
    const isSubsequence = (short: string, long: string) => {
      let i = 0;
      for (const ch of long) if (ch === short[i]) i++;
      return i === short.length;
    };
    for (const seed of rounds) {
      const random = seeded(seed);
      const word = () => random.list(random.int(1, 8), 0, 3).map((n) => "ABCD"[n]).join("");
      const [a, b] = [word(), word()];
      const best = Math.max(...subsets(a.split("")).map((s) => s.join("")).filter((s) => isSubsequence(s, b)).map((s) => s.length));
      const result = last(generateLCSSteps(a, b)).lcsResult!;
      expect(result).toHaveLength(best);
      expect(isSubsequence(result, a) && isSubsequence(result, b)).toBe(true);
    }
  });

  it("KMP finds every occurrence, overlapping ones included", () => {
    for (const seed of rounds) {
      const random = seeded(seed);
      const text = random.list(20, 0, 1).map((n) => "AB"[n]).join("");
      const pattern = random.list(random.int(1, 4), 0, 1).map((n) => "AB"[n]).join("");
      const expected = text.split("").flatMap((_, i) => (text.startsWith(pattern, i) ? [i] : []));
      expect(last(generateKMPSteps(text, pattern)).kmpMatchedIndices ?? []).toEqual(expected);
    }
  });

  it("climbing stairs follows Fibonacci", () => {
    expect(last(generateDp1DSteps(10)).array).toEqual([1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]);
  });

  it("N-Queens places queens that do not attack each other", () => {
    for (const n of [4, 5, 6]) {
      const board = last(generateNQueensSteps(n)).nQueensBoard!;
      expect(new Set(board).size).toBe(n);
      expect(new Set(board.map((col, row) => col - row)).size).toBe(n);
      expect(new Set(board.map((col, row) => col + row)).size).toBe(n);
    }
  });

  it("interval scheduling picks as many non-overlapping activities as possible", () => {
    for (const seed of rounds) {
      const random = seeded(seed);
      const activities = Array.from({ length: 7 }, (_, i) => {
        const start = random.int(0, 12);
        return { id: `a${i}`, name: `A${i}`, start, end: start + random.int(1, 5), status: "normal" as const };
      });
      const fits = (list: { start: number; end: number }[]) => {
        const sorted = [...list].sort((a, b) => a.end - b.end);
        return sorted.every((item, i) => i === 0 || item.start >= sorted[i - 1].end);
      };
      const picked = last(generateIntervalSchedulingSteps(activities)).intervals!.filter((i) => i.status === "selected");
      expect(fits(picked)).toBe(true);
      expect(picked).toHaveLength(Math.max(...subsets(activities).filter(fits).map((s) => s.length)));
    }
  });
});

describe("hash tables, lists, stack and queue", () => {
  it("chaining keeps each key in its own bucket", () => {
    const keys = [12, 19, 26, 42, 7, 3];
    const buckets = last(generateHashTableSteps(keys, 7)).hashBuckets!;
    for (const { index, items } of buckets) {
      expect(items.map((i) => i.key)).toEqual(keys.filter((k) => k % 7 === index));
    }
  });

  it("linear probing puts each key in the first free slot after its hash", () => {
    const keys = [12, 26, 42, 19, 31, 5];
    const slots: (number | undefined)[] = Array(7).fill(undefined);
    for (const key of keys) {
      let i = key % 7;
      while (slots[i] !== undefined) i = (i + 1) % 7;
      slots[i] = key;
    }
    const buckets = last(generateHashOpenAddressingSteps(keys, 7)).hashBuckets!;
    expect(buckets.map((b) => b.items[0]?.key)).toEqual(slots);
  });

  it("reversing a list follows the links back to front", () => {
    const final = last(generateReverseLinkedListSteps([1, 2, 3, 4]));
    const byId = new Map(final.linkedList!.map((n) => [n.id, n]));
    const walked: number[] = [];
    for (let id = final.headId; id; id = byId.get(id)!.nextId ?? undefined) walked.push(Number(byId.get(id)!.value));
    expect(walked).toEqual([4, 3, 2, 1]);
  });

  it("stack only changes at the top, queue only leaves from the front", () => {
    const steps = generateLinearOpsSteps();
    steps.slice(1).forEach((step, i) => {
      const [before, after] = [steps[i].linearOpsStack!, step.linearOpsStack!];
      const shared = Math.min(before.length, after.length);
      expect(after.slice(0, shared)).toEqual(before.slice(0, shared));

      const [queueBefore, queueAfter] = [steps[i].linearOpsQueue!, step.linearOpsQueue!];
      const left = queueBefore.length - queueBefore.filter((item) => queueAfter.includes(item)).length;
      expect(queueAfter.slice(0, queueBefore.length - left)).toEqual(queueBefore.slice(left));
    });
  });
});
