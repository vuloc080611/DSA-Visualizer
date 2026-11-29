import { ALGORITHMS } from "@/lib/algorithms";
import { generateNearlySortedArray, generateRandomArray, generateReversedArray } from "@/lib/utils";
import { instrumentPlaygroundCode } from "./sandboxEngine";
import { BenchmarkPoint, BenchmarkReport } from "./types";

const BENCHMARK_SIZES = [10, 35, 80, 150];
const REFERENCE_SORT_IDS = ["bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quick-sort", "heap-sort"];

export function getBenchmarkReferenceAlgorithms() {
  return ALGORITHMS.filter((a) => REFERENCE_SORT_IDS.includes(a.id));
}

function makeArrayForBenchmark(size: number, arrayType: "random" | "nearly" | "reversed"): number[] {
  if (arrayType === "nearly") return generateNearlySortedArray(size);
  if (arrayType === "reversed") return generateReversedArray(size);
  return generateRandomArray(size, 5, 500);
}

/**
 * Benchmarks user's Array/Sorting code across multiple input sizes [10, 35, 80, 150]
 * head-to-head against a built-in reference algorithm from ALGORITHMS.
 */
export function runHeadToHeadBenchmark(
  userCode: string,
  referenceAlgorithmId: string,
  arrayType: "random" | "nearly" | "reversed"
): BenchmarkReport {
  const refAlg = ALGORITHMS.find((a) => a.id === referenceAlgorithmId) || ALGORITHMS[0];
  const points: BenchmarkPoint[] = [];

  let ops = 0;
  let userComparisons = 0;
  let userSwaps = 0;
  let benchStart = 0;

  const __L = () => {};
  const __tick = () => {
    ops++;
    if (ops > 250000) {
      throw new Error("Vượt ngưỡng vòng lặp khi chạy Benchmark.");
    }
    if ((ops & 2047) === 0 && performance.now() - benchStart > 1000) {
      throw new Error("Benchmark vượt thời gian cho phép (1000ms).");
    }
  };

  const silentConsole = { log: () => {}, warn: () => {}, error: () => {} };

  const benchViz = Object.assign(
    (_arr: number[], meta?: { highlights?: number[]; compare?: number[]; swapping?: number[]; swap?: number[] }) => {
      if ((meta?.highlights && meta.highlights.length > 1) || (meta?.compare && meta.compare.length > 1)) {
        userComparisons++;
      }
      if ((meta?.swapping && meta.swapping.length > 0) || (meta?.swap && meta.swap.length > 0)) {
        userSwaps++;
      }
    },
    {
      array: (_arr: number[], meta?: { highlights?: number[]; compare?: number[]; swapping?: number[]; swap?: number[] }) => {
        if ((meta?.highlights && meta.highlights.length > 1) || (meta?.compare && meta.compare.length > 1)) {
          userComparisons++;
        }
        if ((meta?.swapping && meta.swapping.length > 0) || (meta?.swap && meta.swap.length > 0)) {
          userSwaps++;
        }
      },
      swap: (arr: number[], i: number, j: number) => {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        userSwaps++;
      },
      watch: () => {},
      grid: () => {},
      graph: () => {},
      tree: () => {},
      heap: () => {},
      linear: () => {},
    }
  );

  try {
    const instrumented = instrumentPlaygroundCode(userCode);
    // eslint-disable-next-line no-new-func
    const factory = new Function(
      "console",
      "__L",
      "__tick",
      `"use strict";\n${instrumented}\nif (typeof run === "function") return run;\nif (typeof sort === "function") return sort;\nthrow new Error("Cần định nghĩa hàm run(arr, viz) hoặc sort(arr, step) để Benchmark.");`
    );
    const userFn = factory(silentConsole, __L, __tick) as (arr: number[], viz: unknown) => void;

    for (const size of BENCHMARK_SIZES) {
      const base = makeArrayForBenchmark(size, arrayType);

      // Run user function
      const userArr = [...base];
      ops = 0;
      userComparisons = 0;
      userSwaps = 0;
      benchStart = performance.now();
      const tU0 = performance.now();
      userFn(userArr, benchViz);
      const userMs = Number(Math.max(0.01, performance.now() - tU0).toFixed(2));

      // Run reference algorithm steps
      const tR0 = performance.now();
      const refSteps = refAlg.generateSteps({ array: [...base] });
      const refMs = Number(Math.max(0.01, performance.now() - tR0).toFixed(2));
      const lastRef = refSteps[refSteps.length - 1] || {};

      points.push({
        size,
        userMs,
        userComparisons,
        userSwaps,
        refMs,
        refComparisons: lastRef.comparisons ?? refSteps.length,
        refSwaps: lastRef.swaps ?? 0,
      });
    }

    return {
      referenceId: refAlg.id,
      referenceName: refAlg.name,
      arrayType,
      points,
    };
  } catch (err: unknown) {
    return {
      referenceId: refAlg.id,
      referenceName: refAlg.name,
      arrayType,
      points: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
