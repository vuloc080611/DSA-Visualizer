import { describe, expect, it } from "vitest";
import { getAlgorithmById } from "@/lib/algorithms";
import { checkArrayInput } from "@/lib/inputRules";
import { decodeVisualizerState, encodeVisualizerState } from "@/lib/visualizerUrl";

const alg = (id: string) => getAlgorithmById(id)!;

describe("visualizer links", () => {
  it("keeps the address short when nothing changed", () => {
    const quick = alg("quick-sort");
    expect(encodeVisualizerState(quick, { array: quick.defaultArray, step: 0 })).toBe("");
  });

  it("round-trips an array, target and step", () => {
    const search = alg("binary-search");
    const query = encodeVisualizerState(search, { array: [3, 8, 15, 21], target: 15, step: 4 });
    expect(query).toBe("a=3,8,15,21&t=15&step=5");
    expect(decodeVisualizerState(search, `?${query}`)).toMatchObject({ array: [3, 8, 15, 21], target: 15, step: 4 });
  });

  it("round-trips a maze", () => {
    const dijkstra = alg("dijkstra");
    const maze = { start: [0, 0] as [number, number], end: [14, 24] as [number, number], walls: [[1, 1], [7, 12]] as [number, number][] };
    const query = encodeVisualizerState(dijkstra, { ...maze, step: 0 });
    expect(decodeVisualizerState(dijkstra, query)).toMatchObject(maze);
  });

  it.each(["a=1,2", "a=1,x,3", "a=1.5,2,3", `a=${Array(30).fill(1).join(",")}`, "a=<script>,1,2", "step=-4", "step=abc"])(
    "falls back to defaults for %s",
    (query) => {
      const state = decodeVisualizerState(alg("quick-sort"), query);
      expect(state.array).toBeUndefined();
      expect(state.step).toBe(0);
    }
  );
});

describe("checkArrayInput", () => {
  it("allows negatives in general but not for counting sort", () => {
    expect(checkArrayInput([-2, 1, -3], "kadane")).toBeNull();
    expect(checkArrayInput([-2, 1, 3], "counting-sort")).toMatch(/0 đến 99/);
  });
});
