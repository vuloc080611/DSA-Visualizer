import { describe, expect, it } from "vitest";
import { ALGORITHMS, getAlgorithmById } from "@/lib/algorithms";
import { CODE_LANGUAGES } from "@/lib/algorithms/snippets/markers";
import type { AlgorithmRunConfig, Step } from "@/lib/types";
import { parseGraphText } from "@/lib/graphInput";

// Lines that a step may leave unhighlighted: closing summaries, and phases the short snippet does not contain.
const WITHOUT_LINE: Record<string, number[]> = {
  "merge-sort": [16], "quick-sort": [14], bfs: [10], dfs: [10], bst: [35], "avl-tree": [34],
  "floyd-cycle": [11, 15], "knapsack-01": [15, 18], lcs: [15, 18, 20], "segment-tree": [22],
  "linear-ops": [8], "hash-open-addressing": [7], "tree-traversals": [12],
};
const VOID_IN_SOME_LANGUAGES: Record<string, number> = {
  "bubble-sort": 10, "selection-sort": 10, "insertion-sort": 10, "heap-sort": 14,
};

const EXTRA_RUNS: Record<string, AlgorithmRunConfig[]> = {
  "bubble-sort": [{ array: [1, 2, 3] }],
  "linear-search": [{ array: [1, 2, 3], target: 9 }],
  "binary-search": [{ array: [1, 2, 3], target: 9 }],
  "two-sum": [{ array: [1, 2, 3], target: 99 }],
  "avl-tree": [{ treeValues: [30, 10, 20] }, { treeValues: [30, 20, 10] }, { treeValues: [10, 30, 20] }],
  bst: [{ treeValues: [5, 4, 3] }, { treeValues: [3, 4, 5] }],
  "bellman-ford": [{ graph: parseGraphText("A B 1\nB A -2", "bellman-ford").graph }],
};

describe("code beside the animation", () => {
  it.each(ALGORITHMS.map((a) => [a.id, a] as const))("%s highlights a real line for every step", (id, algorithm) => {
    const runs = [undefined, ...(EXTRA_RUNS[id] ?? [])];
    for (const step of runs.flatMap((config): Step[] => algorithm.generateSteps(config))) {
      const key = step.codeLine!;
      expect(key, step.description).toBeDefined();
      if (WITHOUT_LINE[id]?.includes(key)) continue;
      for (const language of CODE_LANGUAGES) {
        const line = algorithm.stepLines[language][key];
        if (line === undefined && VOID_IN_SOME_LANGUAGES[id] === key) continue;
        expect(line, `${id} ${language} step ${key}: ${step.description}`).toBeDefined();
        expect(algorithm.code[language].split("\n")[line - 1].trim()).not.toBe("");
      }
    }
  });

  it("shows no authoring markers to the learner", () => {
    for (const { code } of ALGORITHMS) for (const language of CODE_LANGUAGES) expect(code[language]).not.toMatch(/(\/\/|#)@\d/);
  });

  it("points at the statement the step describes", () => {
    const bubble = getAlgorithmById("bubble-sort")!;
    const swap = bubble.generateSteps({ array: [3, 1, 2] }).find((s) => s.swapping)!;
    expect(swap.description).toBe("Do 3 > 1, đổi chỗ (swap) hai phần tử.");
    const lineIn = (language: (typeof CODE_LANGUAGES)[number]) =>
      bubble.code[language].split("\n")[bubble.stepLines[language][swap.codeLine!] - 1].trim();
    expect(lineIn("java")).toContain("arr[j] = arr[j + 1]");
    expect(lineIn("cpp")).toContain("swap(arr[j], arr[j + 1])");
    expect(lineIn("python")).toBe("arr[j], arr[j + 1] = arr[j + 1], arr[j]");
  });
});
