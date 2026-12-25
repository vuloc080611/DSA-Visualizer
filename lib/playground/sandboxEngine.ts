import {
  PlaygroundChallengeRunResult,
  PlaygroundChallengeTask,
  PlaygroundExecutionResult,
  PlaygroundFrame,
  PlaygroundGraphData,
  PlaygroundInputConfig,
  PlaygroundLogEntry,
  PlaygroundMode,
  PlaygroundTreeNode,
} from "./types";
import { deepEqual } from "@/lib/course/codeRunner";

const MAX_FRAMES = 2000;
const MAX_LOOP_OPS = 150000;
const MAX_EXECUTION_MS = 1200;

const IDENTIFIER_RE = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;

export const SANDBOX_BLOCKED_GLOBALS = [
  "window",
  "document",
  "globalThis",
  "self",
  "top",
  "parent",
  "frames",
  "fetch",
  "XMLHttpRequest",
  "WebSocket",
  "localStorage",
  "sessionStorage",
  "indexedDB",
  "navigator",
  "location",
  "history",
  "alert",
  "confirm",
  "prompt",
  "process",
  "require",
  "Function",
] as const;

function splitTopLevelForClauses(inner: string): [string, string, string] | null {
  const parts: string[] = [];
  let start = 0;
  let depth = 0;
  for (let idx = 0; idx < inner.length; idx++) {
    const ch = inner[idx];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      idx++;
      while (idx < inner.length) {
        if (inner[idx] === "\\") {
          idx += 2;
          continue;
        }
        if (inner[idx] === q) break;
        idx++;
      }
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    else if (ch === ")" || ch === "]" || ch === "}") depth--;
    else if (ch === ";" && depth === 0) {
      parts.push(inner.slice(start, idx));
      start = idx + 1;
    }
  }
  parts.push(inner.slice(start));
  if (parts.length !== 3) return null;
  return [parts[0], parts[1], parts[2]];
}

export function cloneData<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => cloneData(item)) as unknown as T;
  const copy: Record<string, unknown> = {};
  for (const key of Object.keys(value as Record<string, unknown>)) {
    copy[key] = cloneData((value as Record<string, unknown>)[key]);
  }
  return copy as T;
}

function formatDebugValue(val: unknown): string {
  if (val === undefined) return "undefined";
  if (val === null) return "null";
  if (typeof val === "string") return `"${val}"`;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  try {
    const raw = JSON.stringify(val);
    return raw.length > 48 ? `${raw.slice(0, 45)}...` : raw;
  } catch {
    return String(val);
  }
}

function formatLogValue(val: unknown): string {
  if (val === undefined) return "undefined";
  if (typeof val === "object" && val !== null) {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

function buildTreeFromValues(values: (number | null)[]): PlaygroundTreeNode | null {
  if (!values || values.length === 0) return null;
  let root: PlaygroundTreeNode | null = null;
  const insert = (node: PlaygroundTreeNode | null, val: number): PlaygroundTreeNode => {
    if (!node) return { value: val, left: null, right: null };
    if (val < Number(node.value)) node.left = insert(node.left ?? null, val);
    else if (val > Number(node.value)) node.right = insert(node.right ?? null, val);
    return node;
  };
  for (const val of values) {
    if (typeof val === "number" && !isNaN(val)) {
      root = insert(root, val);
    }
  }
  return root;
}

function buildEmptyGrid(rows: number, cols: number, walls: [number, number][]): (number | string)[][] {
  const grid: (number | string)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 0)
  );
  for (const [r, c] of walls) {
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      grid[r][c] = "#";
    }
  }
  return grid;
}

/**
 * Character-aware pre-processor:
 * 1) Injects `__tick();` inside for/while/do loops (keeping exact line count untouched).
 * 2) Wraps `step(`, `viz.*(`, `console.*(` calls with `(__L(line), fn)` outside strings/comments
 *    so the Playground IDE highlights the exact source line for every animation step & log.
 */
export function instrumentPlaygroundCode(sourceCode: string): string {
  const len = sourceCode.length;
  let out = "";
  let i = 0;
  let line = 1;

  while (i < len) {
    const ch = sourceCode[i];
    const next = sourceCode[i + 1];

    // Skip single-line comments cleanly
    if (ch === "/" && next === "/") {
      const start = i;
      while (i < len && sourceCode[i] !== "\n") i++;
      out += sourceCode.slice(start, i);
      continue;
    }

    // Skip block comments cleanly while counting newlines
    if (ch === "/" && next === "*") {
      const start = i;
      i += 2;
      while (i < len && !(sourceCode[i] === "*" && sourceCode[i + 1] === "/")) {
        if (sourceCode[i] === "\n") line++;
        i++;
      }
      if (i < len) i += 2;
      out += sourceCode.slice(start, i);
      continue;
    }

    // Skip string literals ('...', "...", `...`)
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      const start = i;
      i++;
      while (i < len) {
        if (sourceCode[i] === "\\") {
          if (sourceCode[i + 1] === "\n") line++;
          i += 2;
          continue;
        }
        if (sourceCode[i] === "\n") line++;
        if (sourceCode[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      out += sourceCode.slice(start, i);
      continue;
    }

    if (ch === "\n") {
      line++;
      out += ch;
      i++;
      continue;
    }

    // Detect `for (...) {`, `while (...) {`, `do {`
    if (ch === "f" || ch === "w" || ch === "d") {
      const prevChar = i > 0 ? sourceCode[i - 1] : " ";
      const isBoundary = !/[a-zA-Z0-9_$]/.test(prevChar);
      if (isBoundary) {
        if (sourceCode.startsWith("do", i) && !/[a-zA-Z0-9_$]/.test(sourceCode[i + 2] || "")) {
          const rest = sourceCode.slice(i + 2);
          const match = rest.match(/^\s*\{/);
          if (match) {
            out += "do" + match[0] + " __tick();";
            for (const c of match[0]) if (c === "\n") line++;
            i += 2 + match[0].length;
            continue;
          }
        }
        const kw = sourceCode.startsWith("for", i) ? "for" : sourceCode.startsWith("while", i) ? "while" : "";
        if (kw && !/[a-zA-Z0-9_$]/.test(sourceCode[i + kw.length] || "")) {
          let cursor = i + kw.length;
          while (cursor < len && /\s/.test(sourceCode[cursor])) cursor++;
          if (sourceCode[cursor] === "(") {
            let depth = 0;
            let p = cursor;
            while (p < len) {
              const pc = sourceCode[p];
              if (pc === "'" || pc === '"' || pc === "`") {
                const q = pc;
                p++;
                while (p < len) {
                  if (sourceCode[p] === "\\") {
                    p += 2;
                    continue;
                  }
                  if (sourceCode[p] === q) {
                    p++;
                    break;
                  }
                  p++;
                }
                continue;
              }
              if (pc === "(") depth++;
              else if (pc === ")") {
                depth--;
                if (depth === 0) {
                  p++;
                  break;
                }
              }
              p++;
            }
            const afterParen = sourceCode.slice(p);
            const braceMatch = afterParen.match(/^\s*\{/);
            if (depth === 0 && braceMatch) {
              const headerSlice = sourceCode.slice(i, p + braceMatch[0].length);
              for (const c of headerSlice) if (c === "\n") line++;
              out += headerSlice + " __tick();";
              i = p + braceMatch[0].length;
              continue;
            }
            // Also guard braceless `while (cond) stmt;` and 3-clause `for (init; cond; inc) stmt;`
            if (depth === 0) {
              const rawHeader = sourceCode.slice(i, p);
              const inner = sourceCode.slice(cursor + 1, p - 1);
              if (kw === "while" && inner.trim().length > 0) {
                for (const c of rawHeader) if (c === "\n") line++;
                out += `while ((__tick(), (${inner})))`;
                i = p;
                continue;
              }
              if (kw === "for") {
                const clauses = splitTopLevelForClauses(inner);
                if (clauses) {
                  for (const c of rawHeader) if (c === "\n") line++;
                  const condExpr = clauses[1].trim() ? `(__tick(), (${clauses[1]}))` : "(__tick(), true)";
                  out += `for (${clauses[0]}; ${condExpr}; ${clauses[2]})`;
                  i = p;
                  continue;
                }
              }
            }
          }
        }
      }
    }

    // Track line numbers at call sites: `step(...)`, `viz(...)`, `viz.method(...)`, `console.log(...)`
    const prevIsIdent = i > 0 && /[a-zA-Z0-9_$.]/.test(sourceCode[i - 1]);
    if (!prevIsIdent) {
      const rest = sourceCode.slice(i);
      const callMatch = rest.match(/^(viz(?:\.[a-zA-Z_$][a-zA-Z0-9_$]*)?|step|console\.(?:log|warn|error))\s*\(/);
      if (callMatch) {
        const targetExpr = callMatch[1];
        const parenOffset = callMatch[0].length - 1;
        // Inject comma expression `(__L(line), targetExpr)` right before `(`
        if (targetExpr.includes(".")) {
          const dotIdx = targetExpr.indexOf(".");
          const obj = targetExpr.slice(0, dotIdx);
          const prop = targetExpr.slice(dotIdx);
          out += `(__L(${line}), ${obj})${prop}(`;
        } else {
          out += `(__L(${line}), ${targetExpr})(`;
        }
        i += parenOffset + 1;
        continue;
      }
    }

    out += ch;
    i++;
  }

  return out;
}

/**
 * Compile user source code with loop guard & line instrumentation,
 * supporting both modern `run(...)` and legacy `sort(arr, step)`.
 */
function compilePlaygroundEntry(
  code: string,
  preferredFnName?: string
): {
  compileWithConsole: (mockConsole: unknown) => { fn: (...args: unknown[]) => unknown; name: string };
  setActiveLineSetter: (setter: (l: number) => void) => void;
  setTickHandler: (handler: () => void) => void;
} {
  let lineSetter: (l: number) => void = () => {};
  let tickHandler: () => void = () => {};

  const __L = (l: number) => {
    lineSetter(l);
  };
  const __tick = () => {
    tickHandler();
  };

  const instrumented = instrumentPlaygroundCode(code);

  if (preferredFnName && !IDENTIFIER_RE.test(preferredFnName)) {
    throw new Error(`Tên hàm không hợp lệ: '${preferredFnName}'.`);
  }

  const probe = preferredFnName
    ? `if (typeof ${preferredFnName} !== "function") { throw new Error("Không tìm thấy hàm '${preferredFnName}(...)'. Vui lòng giữ nguyên tên hàm yêu cầu."); } return { fn: ${preferredFnName}, name: "${preferredFnName}" };`
    : `
      if (typeof run === "function") return { fn: run, name: "run" };
      if (typeof sort === "function") return { fn: sort, name: "sort" };
      if (typeof solve === "function") return { fn: solve, name: "solve" };
      throw new Error("Không tìm thấy hàm 'run(input, viz)' hoặc 'sort(arr, step)'. Hãy định nghĩa 1 trong 2 hàm này!");
    `;

  const preamble = `"use strict";`;
   
  const factory = new Function(
    "console",
    "__L",
    "__tick",
    ...SANDBOX_BLOCKED_GLOBALS,
    `${preamble}\n${instrumented}\n${probe}`
  );
  const blockedArgs = SANDBOX_BLOCKED_GLOBALS.map(() => undefined);

  return {
    setActiveLineSetter: (setter: (l: number) => void) => {
      lineSetter = setter;
    },
    setTickHandler: (handler: () => void) => {
      tickHandler = handler;
    },
    compileWithConsole: (mockConsole: unknown) =>
      factory(mockConsole, __L, __tick, ...blockedArgs) as {
        fn: (...args: unknown[]) => unknown;
        name: string;
      },
  };
}

export function executePlaygroundCode(
  code: string,
  mode: PlaygroundMode,
  inputConfig: PlaygroundInputConfig,
  preferredFnName?: string
): PlaygroundExecutionResult {
  const logs: PlaygroundLogEntry[] = [];
  const frames: PlaygroundFrame[] = [];
  let activeLine: number | undefined = undefined;
  let watchedVars: Record<string, string> = {};
  let comparisons = 0;
  let swaps = 0;

  const nowTime = () =>
    new Date().toLocaleTimeString("vi-VN", { hour12: false });

  const pushLog = (type: PlaygroundLogEntry["type"], message: string) => {
    if (logs.length >= 250) return;
    logs.push({
      type,
      message,
      timestamp: nowTime(),
      stepIndex: Math.max(0, frames.length - 1),
      line: activeLine,
    });
  };

  pushLog("info", `Bắt đầu biên dịch sandbox (${mode.toUpperCase()})...`);

  const mergeVars = (inlineVars?: Record<string, unknown>): Record<string, string> | undefined => {
    if (inlineVars) {
      const next: Record<string, string> = { ...watchedVars };
      for (const [k, v] of Object.entries(inlineVars)) {
        next[k] = formatDebugValue(v);
      }
      watchedVars = next;
    }
    return Object.keys(watchedVars).length > 0 ? { ...watchedVars } : undefined;
  };

  const ensureQuota = () => {
    if (frames.length >= MAX_FRAMES) {
      throw new Error(`Đạt giới hạn ${MAX_FRAMES} khung hình hoạt ảnh để bảo vệ trình duyệt!`);
    }
  };

  const recordArrayFrame = (
    arr: number[],
    meta?: {
      highlights?: number[];
      compare?: number[];
      swapping?: number[];
      swap?: number[];
      sorted?: number[];
      pivot?: number;
      target?: number;
      window?: [number, number];
      pointers?: Record<string, number>;
      vars?: Record<string, unknown>;
      description?: string;
    }
  ) => {
    ensureQuota();
    const hl = meta?.highlights || meta?.compare;
    const sw = meta?.swapping || meta?.swap;
    if (hl && hl.length > 1) comparisons++;
    if (sw && sw.length > 0) swaps++;

    frames.push({
      stepIndex: frames.length,
      mode: "array",
      description: meta?.description || `Bước #${frames.length + 1}`,
      line: activeLine,
      vars: mergeVars(meta?.vars),
      array: Array.isArray(arr) ? arr.map((v) => Number(v)) : [],
      highlights: hl ? [...hl] : undefined,
      swapping: sw ? [...sw] : undefined,
      sorted: meta?.sorted ? [...meta.sorted] : undefined,
      pivot: meta?.pivot,
      target: meta?.target ?? inputConfig.target,
      window: meta?.window ? [meta.window[0], meta.window[1]] : undefined,
      pointers: meta?.pointers ? { ...meta.pointers } : undefined,
    });
  };

  const recordGridFrame = (
    gridInput: (number | string)[][],
    meta?: {
      current?: [number, number];
      visited?: [number, number][];
      frontier?: [number, number][];
      path?: [number, number][];
      highlights?: [number, number][];
      start?: [number, number];
      end?: [number, number];
      walls?: [number, number][];
      vars?: Record<string, unknown>;
      description?: string;
    }
  ) => {
    ensureQuota();
    if (meta?.highlights && meta.highlights.length > 0) comparisons++;
    if (meta?.current) swaps++;

    frames.push({
      stepIndex: frames.length,
      mode: "grid",
      description: meta?.description || `Lưới bước #${frames.length + 1}`,
      line: activeLine,
      vars: mergeVars(meta?.vars),
      grid: Array.isArray(gridInput) ? gridInput.map((row) => [...row]) : [],
      gridStart: meta?.start || inputConfig.gridStart,
      gridEnd: meta?.end || inputConfig.gridEnd,
      gridWalls: meta?.walls ? cloneData(meta.walls) : cloneData(inputConfig.gridWalls),
      gridCurrent: meta?.current ? [...meta.current] : undefined,
      gridVisited: meta?.visited ? meta.visited.map((p) => [...p] as [number, number]) : undefined,
      gridFrontier: meta?.frontier ? meta.frontier.map((p) => [...p] as [number, number]) : undefined,
      gridPath: meta?.path ? meta.path.map((p) => [...p] as [number, number]) : undefined,
      gridHighlights: meta?.highlights ? meta.highlights.map((p) => [...p] as [number, number]) : undefined,
    });
  };

  const recordGraphFrame = (
    graphOrMeta?:
      | PlaygroundGraphData
      | {
          graph?: PlaygroundGraphData;
          current?: string;
          visited?: string[];
          frontier?: string[];
          queue?: string[];
          stack?: string[];
          path?: string[];
          activeEdge?: [string, string];
          visitedEdges?: [string, string][];
          distances?: Record<string, number | string>;
          vars?: Record<string, unknown>;
          description?: string;
        },
    maybeMeta?: {
      current?: string;
      visited?: string[];
      frontier?: string[];
      queue?: string[];
      stack?: string[];
      path?: string[];
      activeEdge?: [string, string];
      visitedEdges?: [string, string][];
      distances?: Record<string, number | string>;
      vars?: Record<string, unknown>;
      description?: string;
    }
  ) => {
    ensureQuota();
    const isGraphObj = graphOrMeta && "nodes" in graphOrMeta && "edges" in graphOrMeta;
    const graphData: PlaygroundGraphData = isGraphObj
      ? cloneData(graphOrMeta as PlaygroundGraphData)
      : cloneData((graphOrMeta as { graph?: PlaygroundGraphData })?.graph || inputConfig.graph);
    const meta = (isGraphObj ? maybeMeta : graphOrMeta) || {};
    const m = meta as NonNullable<typeof maybeMeta>;

    if (m.activeEdge) comparisons++;
    if (m.current) swaps++;

    frames.push({
      stepIndex: frames.length,
      mode: "graph",
      description: m.description || `Đồ thị bước #${frames.length + 1}`,
      line: activeLine,
      vars: mergeVars(m.vars),
      graph: graphData,
      graphCurrent: m.current,
      graphVisited: m.visited ? [...m.visited] : undefined,
      graphFrontier: m.frontier || m.queue || m.stack ? [...(m.frontier || m.queue || m.stack || [])] : undefined,
      graphPath: m.path ? [...m.path] : undefined,
      graphActiveEdge: m.activeEdge ? [m.activeEdge[0], m.activeEdge[1]] : undefined,
      graphVisitedEdges: m.visitedEdges ? cloneData(m.visitedEdges) : undefined,
      graphDistances: m.distances ? { ...m.distances } : undefined,
    });
  };

  const recordTreeFrame = (
    treeOrHeap: PlaygroundTreeNode | number[] | null,
    meta?: {
      active?: (string | number)[];
      visited?: (string | number)[];
      found?: string | number;
      swapIndices?: [number, number];
      vars?: Record<string, unknown>;
      description?: string;
    }
  ) => {
    ensureQuota();
    if (meta?.active && meta.active.length > 0) comparisons++;
    if (meta?.swapIndices) swaps++;

    const isHeapArray = Array.isArray(treeOrHeap);
    frames.push({
      stepIndex: frames.length,
      mode: "tree",
      description: meta?.description || `Cây bước #${frames.length + 1}`,
      line: activeLine,
      vars: mergeVars(meta?.vars),
      heapArray: isHeapArray ? [...treeOrHeap] : undefined,
      tree: isHeapArray ? undefined : cloneData(treeOrHeap),
      treeActive: meta?.active ? [...meta.active] : undefined,
      treeVisited: meta?.visited ? [...meta.visited] : undefined,
      treeFound: meta?.found,
      treeSwapIndices: meta?.swapIndices ? [meta.swapIndices[0], meta.swapIndices[1]] : undefined,
    });
  };

  const recordLinearFrame = (meta: {
    kind?: "stack" | "queue" | "linked-list" | "stack-queue";
    stack?: (string | number)[];
    queue?: (string | number)[];
    list?: { id: string; value: string | number; next?: string | null }[];
    pointers?: Record<string, string | number | null>;
    action?: string;
    highlightIndex?: number;
    vars?: Record<string, unknown>;
    description?: string;
  }) => {
    ensureQuota();
    if (meta.action) swaps++;
    if (meta.highlightIndex !== undefined) comparisons++;

    frames.push({
      stepIndex: frames.length,
      mode: "linear",
      description: meta.description || meta.action || `Bước #${frames.length + 1}`,
      line: activeLine,
      vars: mergeVars(meta.vars),
      linearKind: meta.kind || (meta.list ? "linked-list" : meta.stack && meta.queue ? "stack-queue" : meta.queue ? "queue" : "stack"),
      stack: meta.stack ? [...meta.stack] : undefined,
      queue: meta.queue ? [...meta.queue] : undefined,
      list: meta.list ? cloneData(meta.list) : undefined,
      listPointers: meta.pointers ? { ...meta.pointers } : undefined,
      linearAction: meta.action,
      linearHighlightIndex: meta.highlightIndex,
    });
  };

  // Universal callable `viz` function compatible with legacy `step(arr, meta)` AND `viz.*`
  const universalStep = (firstArg: unknown, meta?: Record<string, unknown>) => {
    if (mode === "grid" && Array.isArray(firstArg) && Array.isArray(firstArg[0])) {
      recordGridFrame(firstArg as (number | string)[][], meta as never);
      return;
    }
    if (mode === "graph") {
      recordGraphFrame(firstArg as never, meta as never);
      return;
    }
    if (mode === "tree") {
      recordTreeFrame(firstArg as never, meta as never);
      return;
    }
    if (mode === "linear") {
      recordLinearFrame((firstArg as never) || {});
      return;
    }
    recordArrayFrame(firstArg as number[], meta as never);
  };

  const viz = Object.assign(universalStep, {
    array: recordArrayFrame,
    grid: recordGridFrame,
    graph: recordGraphFrame,
    tree: recordTreeFrame,
    heap: recordTreeFrame,
    linear: recordLinearFrame,
    watch: (vars: Record<string, unknown>) => {
      mergeVars(vars);
    },
    swap: (arr: number[], i: number, j: number, description?: string) => {
      [arr[i], arr[j]] = [arr[j], arr[i]];
      recordArrayFrame(arr, {
        swapping: [i, j],
        description: description || `Hoán đổi [${i}] ↔ [${j}]`,
      });
    },
  });

  const sandboxConsole = {
    log: (...args: unknown[]) => pushLog("log", args.map(formatLogValue).join(" ")),
    warn: (...args: unknown[]) => pushLog("warn", args.map(formatLogValue).join(" ")),
    error: (...args: unknown[]) => pushLog("error", args.map(formatLogValue).join(" ")),
  };

  let ops = 0;
  const startTime = typeof performance !== "undefined" ? performance.now() : Date.now();

  try {
    const compiled = compilePlaygroundEntry(code, preferredFnName) as unknown as {
      compileWithConsole: (c: unknown) => { fn: (...args: unknown[]) => unknown; name: string };
      setActiveLineSetter: (setter: (l: number) => void) => void;
      setTickHandler: (handler: () => void) => void;
    };

    compiled.setActiveLineSetter((l: number) => {
      activeLine = l;
    });

    compiled.setTickHandler(() => {
      ops++;
      if (ops > MAX_LOOP_OPS) {
        throw new Error(
          `Đã dừng khẩn cấp vì vượt quá ${MAX_LOOP_OPS.toLocaleString()} lượt lặp! Hãy kiểm tra điều kiện dừng vòng lặp.`
        );
      }
      if ((ops & 1023) === 0) {
        const elapsed =
          (typeof performance !== "undefined" ? performance.now() : Date.now()) - startTime;
        if (elapsed > MAX_EXECUTION_MS) {
          throw new Error(
            `Quá thời gian thực thi cho phép (${MAX_EXECUTION_MS}ms). Kiểm tra vòng lặp vô hạn!`
          );
        }
      }
    });

    const { fn, name } = compiled.compileWithConsole(sandboxConsole);

    // Prepare isolated mode input so user mutations don't corrupt UI state
    let modeInput: unknown;
    const ctxArg: unknown = { target: inputConfig.target, initialArray: [...inputConfig.array] };

    if (mode === "array") {
      modeInput = [...inputConfig.array];
    } else if (mode === "grid") {
      const baseGrid = inputConfig.gridValues
        ? cloneData(inputConfig.gridValues)
        : buildEmptyGrid(inputConfig.gridRows, inputConfig.gridCols, inputConfig.gridWalls);
      modeInput = {
        rows: inputConfig.gridRows,
        cols: inputConfig.gridCols,
        start: [...inputConfig.gridStart] as [number, number],
        end: [...inputConfig.gridEnd] as [number, number],
        walls: cloneData(inputConfig.gridWalls),
        grid: baseGrid,
        matrix: baseGrid,
      };
    } else if (mode === "graph") {
      modeInput = cloneData(inputConfig.graph);
    } else if (mode === "tree") {
      modeInput = {
        values: [...inputConfig.treeValues],
        root: buildTreeFromValues(inputConfig.treeValues),
      };
    } else {
      modeInput = {
        items: [...inputConfig.linearItems],
        values: [...inputConfig.linearItems],
      };
    }

    const execStart = typeof performance !== "undefined" ? performance.now() : Date.now();
    const returnValue = name === "sort" ? fn(modeInput, viz, inputConfig.target) : fn(modeInput, viz, ctxArg);
    const durationMs = Number(((typeof performance !== "undefined" ? performance.now() : Date.now()) - execStart).toFixed(2));

    if (frames.length === 0) {
      // Fallback initial frame so canvas never renders blank
      universalStep(mode === "array" ? (modeInput as number[]) : (mode === "grid" ? (modeInput as { grid: (number | string)[][] }).grid : modeInput), {
        description: "Hàm chạy xong nhưng chưa gọi viz / step lần nào.",
      });
      pushLog("warn", "Bạn chưa gọi viz(...) hoặc step(...) để ghi lại khung hình hoạt ảnh.");
    }

    pushLog(
      "info",
      `Thực thi thành công trong ${durationMs}ms • ${frames.length} khung hình • ${comparisons} so sánh • ${swaps} thao tác.`
    );

    return {
      success: true,
      frames,
      logs,
      compileError: null,
      durationMs,
      stats: {
        stepsCount: frames.length,
        comparisons,
        swaps,
        returnValue,
      },
    };
  } catch (err: unknown) {
    const errObj = err instanceof Error ? err : new Error(String(err));
    const msg = errObj.message || "Lỗi thực thi JavaScript";
    pushLog("error", `Lỗi: ${msg}`);

    return {
      success: false,
      frames,
      logs,
      compileError: msg,
      compileErrorLine: activeLine,
      durationMs: 0,
      stats: {
        stepsCount: frames.length,
        comparisons,
        swaps,
      },
    };
  }
}

/**
 * Evaluate a Bug Hunt or Sandbox Quest against hidden & edge test cases safely.
 */
export function runPlaygroundChallengeCheck(
  code: string,
  task: PlaygroundChallengeTask
): PlaygroundChallengeRunResult {
  const results: PlaygroundChallengeRunResult["results"] = [];
  let ops = 0;
  let swapsInCase = 0;

  const mockConsole = {
    log: () => {},
    warn: () => {},
    error: () => {},
  };

  const noopViz = Object.assign(
    (_a: unknown, meta?: { swapping?: number[]; swap?: number[] }) => {
      if (meta?.swapping?.length || meta?.swap?.length) swapsInCase++;
    },
    {
      array: (_a: unknown, meta?: { swapping?: number[]; swap?: number[] }) => {
        if (meta?.swapping?.length || meta?.swap?.length) swapsInCase++;
      },
      grid: () => {},
      graph: () => {},
      tree: () => {},
      heap: () => {},
      linear: () => {},
      watch: () => {},
      swap: (arr: number[], i: number, j: number) => {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        swapsInCase++;
      },
    }
  );

  let userFn: (...args: unknown[]) => unknown;
  const caseStartRef = { t: Date.now() };

  try {
    const compiled = compilePlaygroundEntry(code, task.functionName) as unknown as {
      compileWithConsole: (c: unknown) => { fn: (...args: unknown[]) => unknown };
      setTickHandler: (h: () => void) => void;
    };
    compiled.setTickHandler(() => {
      ops++;
      if (ops > MAX_LOOP_OPS) {
        throw new Error(`Vượt quá ${MAX_LOOP_OPS} vòng lặp (nghi ngờ lặp vô tận).`);
      }
      if ((ops & 1023) === 0 && Date.now() - caseStartRef.t > MAX_EXECUTION_MS) {
        throw new Error(`Quá thời gian ${MAX_EXECUTION_MS}ms!`);
      }
    });
    userFn = compiled.compileWithConsole(mockConsole).fn;
  } catch (err: unknown) {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: task.testCases.length,
      results: [],
      compileError: err instanceof Error ? err.message : String(err),
    };
  }

  let passedCount = 0;

  for (const tc of task.testCases) {
    ops = 0;
    swapsInCase = 0;
    caseStartRef.t = Date.now();
    const clonedArgs = tc.inputArgs.map((arg) => cloneData(arg));
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();

    try {
      const returned = userFn(...clonedArgs, noopViz, { target: tc.target });
      const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
      const durationMs = Math.max(0.01, Number((t1 - t0).toFixed(2)));

      // For in-place sort/modify functions that return undefined, compare the mutated first argument
      const actual = returned !== undefined ? returned : clonedArgs[0];
      const matchesExpected = deepEqual(actual, tc.expected);
      const withinSwapLimit = tc.maxSwaps !== undefined ? swapsInCase <= tc.maxSwaps : true;
      const passed = matchesExpected && withinSwapLimit;

      if (passed) passedCount++;

      results.push({
        name: tc.name,
        passed,
        inputDisplay: tc.inputArgs.map((a) => JSON.stringify(a)).join(", "),
        expectedDisplay: JSON.stringify(tc.expected),
        actualDisplay: JSON.stringify(actual),
        error: !withinSwapLimit
          ? `Vượt giới hạn hoán đổi: dùng ${swapsInCase}/${tc.maxSwaps} lần`
          : undefined,
        durationMs,
        isEdgeCase: tc.isEdgeCase,
        swapsUsed: swapsInCase,
        maxSwaps: tc.maxSwaps,
      });
    } catch (err: unknown) {
      const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
      results.push({
        name: tc.name,
        passed: false,
        inputDisplay: tc.inputArgs.map((a) => JSON.stringify(a)).join(", "),
        expectedDisplay: JSON.stringify(tc.expected),
        actualDisplay: "Runtime Error",
        error: err instanceof Error ? err.message : String(err),
        durationMs: Math.max(0.01, Number((t1 - t0).toFixed(2))),
        isEdgeCase: tc.isEdgeCase,
      });
    }
  }

  return {
    allPassed: passedCount === task.testCases.length && task.testCases.length > 0,
    passedCount,
    totalCount: task.testCases.length,
    results,
  };
}
