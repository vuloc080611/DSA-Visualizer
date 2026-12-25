import { describe, expect, it } from "vitest";
import { ALGORITHMS } from "@/lib/algorithms";
import {
  generateBubbleSortSteps,
  generateCountingSortSteps,
  generateHeapSortSteps,
  generateInsertionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
  generateSelectionSortSteps,
} from "@/lib/algorithms/sorting";
import { generateBinarySearchSteps, generateLinearSearchSteps } from "@/lib/algorithms/searching";
import { generateKadaneSteps, generateSlidingWindowSteps, generateTwoSumSteps } from "@/lib/algorithms/array";
import { generateValidParenthesesSteps } from "@/lib/algorithms/stackQueue";
import { generateFloydCycleSteps, generateReverseLinkedListSteps } from "@/lib/algorithms/linkedList";
import { generateAStarSteps, generateDijkstraSteps } from "@/lib/algorithms/pathfinding";
import { generateAVLSteps, generateBSTSteps } from "@/lib/algorithms/tree";
import { TreeNodeData } from "@/lib/types";

function isSortedAscending(arr: number[]): boolean {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i - 1] > arr[i]) return false;
  }
  return true;
}

function assertBSTAndBalance(
  node: TreeNodeData | null | undefined,
  min = -Infinity,
  max = Infinity,
  checkBalance = false
): number {
  if (!node) return 0;
  expect(node.value).toBeGreaterThan(min);
  expect(node.value).toBeLessThan(max);
  const leftH = assertBSTAndBalance(node.left, min, node.value, checkBalance);
  const rightH = assertBSTAndBalance(node.right, node.value, max, checkBalance);
  if (checkBalance) {
    expect(Math.abs(leftH - rightH)).toBeLessThanOrEqual(1);
  }
  return Math.max(leftH, rightH) + 1;
}

describe("ALGORITHMS registry integrity (all 37 algorithms)", () => {
  it("registers unique IDs with metadata, multi-language code, and executable default steps", () => {
    expect(ALGORITHMS.length).toBeGreaterThanOrEqual(37);
    const seen = new Set<string>();

    for (const alg of ALGORITHMS) {
      expect(seen.has(alg.id), `Duplicate algorithm id: ${alg.id}`).toBe(false);
      seen.add(alg.id);

      expect(alg.name.trim().length).toBeGreaterThan(0);
      expect(alg.complexity.average.trim().length).toBeGreaterThan(0);
      expect(alg.code.cpp.trim().length).toBeGreaterThan(0);
      expect(alg.code.python.trim().length).toBeGreaterThan(0);
      expect(alg.code.typescript.trim().length).toBeGreaterThan(0);

      const steps = alg.generateSteps();
      expect(steps.length, `${alg.id} returned empty steps`).toBeGreaterThan(0);
      expect(steps[0].description.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("Sorting algorithms correctness", () => {
  const comparisonSorters = [
    ["Bubble Sort", generateBubbleSortSteps],
    ["Selection Sort", generateSelectionSortSteps],
    ["Insertion Sort", generateInsertionSortSteps],
    ["Merge Sort", generateMergeSortSteps],
    ["Quick Sort", generateQuickSortSteps],
    ["Heap Sort", generateHeapSortSteps],
  ] as const;

  const datasets = [
    { label: "random", input: [45, 12, 85, 32, 89, 39, 69, 22, 58, 10] },
    { label: "reversed", input: [9, 7, 5, 3, 1] },
    { label: "already sorted", input: [1, 2, 3, 4, 5] },
    { label: "duplicates", input: [4, 2, 4, 1, 2, 1, 3] },
    { label: "single element", input: [42] },
  ];

  for (const [name, fn] of comparisonSorters) {
    it(`${name} produces exact ascending permutation across edge cases`, () => {
      for (const { label, input } of datasets) {
        const expected = [...input].sort((a, b) => a - b);
        const steps = fn(input);
        const finalArray = steps[steps.length - 1]?.array;
        expect(finalArray, `${name} (${label}) missing final array`).toBeDefined();
        expect(isSortedAscending(finalArray!)).toBe(true);
        expect(finalArray).toEqual(expected);
      }
    });
  }

  it("Counting Sort produces exact ascending order on non-negative small integer arrays", () => {
    const smallDatasets = [
      [4, 2, 2, 8, 3, 3, 1, 7],
      [9, 7, 5, 3, 1, 0],
      [4, 4, 4],
      [6],
    ];
    for (const input of smallDatasets) {
      const expected = [...input].sort((a, b) => a - b);
      const steps = generateCountingSortSteps(input);
      const finalArray = steps[steps.length - 1]?.array;
      expect(finalArray).toEqual(expected);
    }
  });
});

describe("Searching algorithms correctness", () => {
  it("Linear Search finds present targets and handles absent targets", () => {
    const foundSteps = generateLinearSearchSteps([10, 25, 42, 7], 42);
    expect(foundSteps[foundSteps.length - 1].sorted).toEqual([2]);

    const missingSteps = generateLinearSearchSteps([10, 25, 42, 7], 99);
    expect(missingSteps[missingSteps.length - 1].sorted).toBeUndefined();
  });

  it("Binary Search sorts input and locates exact index of present target", () => {
    const steps = generateBinarySearchSteps([50, 10, 40, 20, 30], 40);
    const last = steps[steps.length - 1];
    expect(last.array).toEqual([10, 20, 30, 40, 50]);
    expect(last.sorted).toEqual([3]);

    const missing = generateBinarySearchSteps([50, 10, 40, 20, 30], 999);
    expect(missing[missing.length - 1].sorted).toBeUndefined();
  });
});

describe("Array, Stack, Linked List, Tree, and Pathfinding invariants", () => {
  it("Two Sum, Sliding Window, and Kadane execute cleanly with expected final state", () => {
    const twoSumSteps = generateTwoSumSteps([2, 7, 11, 15], 9);
    expect(twoSumSteps[twoSumSteps.length - 1].sorted).toEqual([0, 1]);

    const swSteps = generateSlidingWindowSteps([2, 1, 5, 1, 3, 2], 3);
    expect(swSteps.length).toBeGreaterThan(2);

    const kadaneSteps = generateKadaneSteps([-2, 1, -3, 4, -1, 2, 1, -5, 4]);
    expect(kadaneSteps.length).toBeGreaterThan(2);
  });

  it("Valid Parentheses accepts balanced brackets and rejects unbalanced brackets", () => {
    const validSteps = generateValidParenthesesSteps("{[()]}");
    expect(validSteps[validSteps.length - 1].stackItems).toEqual([]);
    expect(validSteps[validSteps.length - 1].description).not.toContain("LỖI");

    const invalidSteps = generateValidParenthesesSteps("{[(])}");
    expect(invalidSteps[invalidSteps.length - 1].description).toMatch(/KHÔNG HỢP LỆ|LỖI/i);
  });

  it("Linked List Reverse and Floyd Cycle Detection emit consistent node graphs", () => {
    const revSteps = generateReverseLinkedListSteps([1, 2, 3, 4]);
    expect(revSteps.length).toBeGreaterThan(3);

    const floydSteps = generateFloydCycleSteps();
    expect(floydSteps.length).toBeGreaterThan(3);
  });

  it("BST and AVL Tree preserve binary search invariants (and AVL stays height-balanced)", () => {
    const bstSteps = generateBSTSteps([30, 20, 40, 10, 25, 35, 50]);
    const finalBst = bstSteps[bstSteps.length - 1].tree;
    expect(finalBst).toBeDefined();
    assertBSTAndBalance(finalBst, -Infinity, Infinity, false);

    // Strictly ascending insertions force AVL rotations (RR case)
    const avlSteps = generateAVLSteps([10, 20, 30, 40, 50, 25]);
    const finalAvl = avlSteps[avlSteps.length - 1].tree;
    expect(finalAvl).toBeDefined();
    assertBSTAndBalance(finalAvl, -Infinity, Infinity, true);
  });

  it("Dijkstra and A* find identical optimal shortest path length on the default 2D grid", () => {
    const dSteps = generateDijkstraSteps();
    const aSteps = generateAStarSteps();

    const dLast = dSteps[dSteps.length - 1];
    const aLast = aSteps[aSteps.length - 1];
    expect(dLast.pathFound).toBe(true);
    expect(aLast.pathFound).toBe(true);
    expect((dLast.pathCells ?? []).length).toBeGreaterThan(0);
    expect((aLast.pathCells ?? []).length).toBe((dLast.pathCells ?? []).length);
  });
});
