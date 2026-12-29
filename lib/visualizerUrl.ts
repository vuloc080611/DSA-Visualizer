import type { Algorithm, AlgorithmCategory, GraphData } from "@/lib/types";
import { decodeGraph, encodeGraph, graphRuleOf } from "@/lib/graphInput";
import { checkArrayInput } from "@/lib/inputRules";

type Cell = [number, number];

export interface VisualizerUrlState {
  array?: number[];
  target?: number;
  walls?: Cell[];
  start?: Cell;
  end?: Cell;
  graph?: GraphData;
  startNode?: string;
  /** 0-based */
  step: number;
  autoplay: boolean;
}

const ARRAY_CATEGORIES: AlgorithmCategory[] = ["sorting", "searching", "array", "tree"];

/** Some algorithms in these categories (segment tree) run a fixed example instead. */
export const takesArrayInput = (algorithm: Algorithm) =>
  ARRAY_CATEGORIES.includes(algorithm.category) &&
  Boolean(algorithm.defaultArray ?? algorithm.defaultTreeValues);

const sameList = (a?: number[], b?: number[]) => a?.join() === b?.join();
const parseNumber = (raw: string | null) =>
  raw !== null && /^-?\d{1,4}$/.test(raw) ? Number(raw) : undefined;

function defaultGridOf(algorithm: Algorithm) {
  const { rows, cols, start, end, walls = [] } = algorithm.defaultGrid ?? {};
  return rows && cols && start && end ? { rows, cols, start, end, walls } : null;
}

/**
 * Query string for "what I am looking at right now". Only what differs from the default is
 * written, so an untouched page keeps its short address.
 */
export function encodeVisualizerState(
  algorithm: Algorithm,
  state: Omit<VisualizerUrlState, "autoplay">
): string {
  const params = new URLSearchParams();

  if (takesArrayInput(algorithm)) {
    const defaults = algorithm.defaultArray ?? algorithm.defaultTreeValues;
    if (state.array && !sameList(state.array, defaults)) params.set("a", state.array.join(","));
    if (state.target !== undefined && state.target !== algorithm.defaultTarget) {
      params.set("t", String(state.target));
    }
  }

  const grid = defaultGridOf(algorithm);
  if (grid && state.walls && state.start && state.end) {
    const cell = ([r, c]: Cell) => (r * grid.cols + c).toString(36);
    const changed =
      state.start.join() !== grid.start.join() ||
      state.end.join() !== grid.end.join() ||
      state.walls.map(cell).sort().join() !== grid.walls.map(cell).sort().join();
    if (changed) {
      params.set("from", cell(state.start));
      params.set("to", cell(state.end));
      params.set("w", state.walls.map(cell).join("."));
    }
  }

  const rule = graphRuleOf(algorithm.id);
  if (rule && state.graph && algorithm.defaultGraph) {
    const encoded = encodeGraph(state.graph);
    if (encoded !== encodeGraph(algorithm.defaultGraph)) params.set("g", encoded);
    if (rule.hasStart && state.startNode && state.startNode !== state.graph.nodes[0].id) {
      params.set("s", state.startNode);
    }
  }

  if (state.step > 0) params.set("step", String(state.step + 1));
  return params.toString().replace(/%2C/g, ",");
}

/** Reads a query string. Anything malformed is ignored and the default is used instead. */
export function decodeVisualizerState(algorithm: Algorithm, search: string): VisualizerUrlState {
  const params = new URLSearchParams(search);
  const step = parseNumber(params.get("step"));
  const state: VisualizerUrlState = {
    step: step && step > 0 ? step - 1 : 0,
    autoplay: params.get("play") === "1",
  };

  if (takesArrayInput(algorithm)) {
    const numbers = params.get("a")?.split(",").map(parseNumber);
    if (numbers?.every((n) => n !== undefined) && !checkArrayInput(numbers as number[], algorithm.id)) {
      state.array = numbers as number[];
    }
    state.target = parseNumber(params.get("t"));
  }

  if (graphRuleOf(algorithm.id)) {
    state.graph = params.has("g") ? decodeGraph(params.get("g")!, algorithm.id) : undefined;
    const start = params.get("s");
    if ((state.graph ?? algorithm.defaultGraph)?.nodes.some((n) => n.id === start)) state.startNode = start!;
  }

  const grid = defaultGridOf(algorithm);
  if (grid && params.has("w")) {
    const cell = (raw: string | null): Cell | undefined => {
      if (!raw || !/^[0-9a-z]{1,3}$/.test(raw)) return undefined;
      const index = parseInt(raw, 36);
      return index < grid.rows * grid.cols ? [Math.floor(index / grid.cols), index % grid.cols] : undefined;
    };
    const start = cell(params.get("from"));
    const end = cell(params.get("to"));
    const walls = params.get("w")!.split(".").filter(Boolean).slice(0, grid.rows * grid.cols).map(cell);
    if (start && end && start.join() !== end.join() && walls.every((w) => w !== undefined)) {
      state.start = start;
      state.end = end;
      state.walls = (walls as Cell[]).filter(
        (w) => w.join() !== start.join() && w.join() !== end.join()
      );
    }
  }

  return state;
}
