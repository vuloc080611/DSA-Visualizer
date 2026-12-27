import { CodeChallengeSpec } from "./types";

export interface TestCaseResult {
  name: string;
  passed: boolean;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
  durationMs: number;
  isEdgeCase?: boolean;
}

export interface JudgeRunResult {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  results: TestCaseResult[];
  logs: string[];
  compileError?: string;
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a === null || b === null || typeof a !== typeof b) return false;
  if (typeof a !== "object") return false;

  if (Array.isArray(a) !== Array.isArray(b)) return false;

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }

  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);
  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(objB, key)) return false;
    if (!deepEqual(objA[key], objB[key])) return false;
  }

  return true;
}

function cloneValue(val: unknown): unknown {
  if (val === null || typeof val !== "object") return val;
  if (Array.isArray(val)) return val.map(cloneValue);
  const obj = val as Record<string, unknown>;
  const res: Record<string, unknown> = {};
  for (const k of Object.keys(obj)) {
    res[k] = cloneValue(obj[k]);
  }
  return res;
}

function formatVal(val: unknown): string {
  if (val === undefined) return "undefined";
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

const IDENTIFIER_RE = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;

const RUNNER_BLOCKED_GLOBALS = [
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

function splitForClauses(inner: string): [string, string, string] | null {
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
  return parts.length === 3 ? [parts[0], parts[1], parts[2]] : null;
}

/**
 * Character-aware loop iteration & wall-clock guard (skips strings/comments,
 * handles nested parentheses, and protects both braced and braceless loops).
 */
export function guardInfiniteLoops(
  sourceCode: string,
  maxIterations = 120000,
  maxMs = 1000
): string {
  const len = sourceCode.length;
  let out = "";
  let i = 0;

  while (i < len) {
    const ch = sourceCode[i];
    const next = sourceCode[i + 1];

    if (ch === "/" && next === "/") {
      const start = i;
      while (i < len && sourceCode[i] !== "\n") i++;
      out += sourceCode.slice(start, i);
      continue;
    }
    if (ch === "/" && next === "*") {
      const start = i;
      i += 2;
      while (i < len && !(sourceCode[i] === "*" && sourceCode[i + 1] === "/")) i++;
      if (i < len) i += 2;
      out += sourceCode.slice(start, i);
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      const start = i;
      i++;
      while (i < len) {
        if (sourceCode[i] === "\\") {
          i += 2;
          continue;
        }
        if (sourceCode[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      out += sourceCode.slice(start, i);
      continue;
    }

    if (ch === "f" || ch === "w" || ch === "d") {
      const prevChar = i > 0 ? sourceCode[i - 1] : " ";
      if (!/[a-zA-Z0-9_$]/.test(prevChar)) {
        if (sourceCode.startsWith("do", i) && !/[a-zA-Z0-9_$]/.test(sourceCode[i + 2] || "")) {
          const brace = sourceCode.slice(i + 2).match(/^\s*\{/);
          if (brace) {
            out += "do" + brace[0] + " __tick();";
            i += 2 + brace[0].length;
            continue;
          }
        }
        const kw = sourceCode.startsWith("for", i)
          ? "for"
          : sourceCode.startsWith("while", i)
          ? "while"
          : "";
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
            if (depth === 0) {
              const braceMatch = sourceCode.slice(p).match(/^\s*\{/);
              if (braceMatch) {
                out += sourceCode.slice(i, p + braceMatch[0].length) + " __tick();";
                i = p + braceMatch[0].length;
                continue;
              }
              const inner = sourceCode.slice(cursor + 1, p - 1);
              if (kw === "while" && inner.trim().length > 0) {
                out += `while ((__tick(), (${inner})))`;
                i = p;
                continue;
              }
              if (kw === "for") {
                const clauses = splitForClauses(inner);
                if (clauses) {
                  const condExpr = clauses[1].trim()
                    ? `(__tick(), (${clauses[1]}))`
                    : "(__tick(), true)";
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

    out += ch;
    i++;
  }

  const header =
    `let __loopOps = 0;\n` +
    `const __startMs = Date.now();\n` +
    `const __tick = () => {\n` +
    `  if (++__loopOps > ${maxIterations}) throw new Error("Quá giới hạn ${maxIterations} vòng lặp (kiểm tra điều kiện dừng để tránh lặp vô tận)!");\n` +
    `  if ((__loopOps & 1023) === 0 && Date.now() - __startMs > ${maxMs}) throw new Error("Quá thời gian thực thi (${maxMs}ms)!");\n` +
    `};\n`;
  return header + out;
}

export function runCodeChallenge(userCode: string, spec: CodeChallengeSpec): JudgeRunResult {
  const logs: string[] = [];
  const results: TestCaseResult[] = [];

  const mockConsole = {
    log: (...args: unknown[]) => {
      if (logs.length < 40) {
        logs.push(args.map((a) => (typeof a === "object" ? formatVal(a) : String(a))).join(" "));
      }
    },
    warn: (...args: unknown[]) => logs.push("[WARN] " + args.map(String).join(" ")),
    error: (...args: unknown[]) => logs.push("[ERROR] " + args.map(String).join(" ")),
  };

  let userFn: (...args: unknown[]) => unknown;

  try {
    if (!IDENTIFIER_RE.test(spec.functionName)) {
      throw new Error(`Tên hàm không hợp lệ: '${spec.functionName}'.`);
    }
    const guarded = guardInfiniteLoops(userCode);
    const factory = new Function(
      "console",
      ...RUNNER_BLOCKED_GLOBALS,
      `"use strict";\n${guarded}\nif (typeof ${spec.functionName} !== "function") { throw new Error("Không tìm thấy hàm '${spec.functionName}(...)'. Vui lòng giữ nguyên tên hàm mặc định."); }\nreturn ${spec.functionName};`
    );
    userFn = factory(mockConsole, ...RUNNER_BLOCKED_GLOBALS.map(() => undefined)) as (
      ...args: unknown[]
    ) => unknown;
  } catch (err: unknown) {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: spec.testCases.length,
      results: [],
      logs,
      compileError: err instanceof Error ? err.message : String(err),
    };
  }

  let passedCount = 0;

  for (const tc of spec.testCases) {
    const clonedArgs = tc.inputArgs.map(cloneValue);
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    try {
      const actual = userFn(...clonedArgs);
      const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
      const durationMs = Math.max(0.01, Number((t1 - t0).toFixed(2)));
      const passed = deepEqual(actual, tc.expected);
      if (passed) passedCount++;

      results.push({
        name: tc.name,
        passed,
        inputDisplay: tc.inputArgs.map(formatVal).join(", "),
        expectedDisplay: formatVal(tc.expected),
        actualDisplay: formatVal(actual),
        durationMs,
        isEdgeCase: tc.isEdgeCase,
      });
    } catch (err: unknown) {
      const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
      results.push({
        name: tc.name,
        passed: false,
        inputDisplay: tc.inputArgs.map(formatVal).join(", "),
        expectedDisplay: formatVal(tc.expected),
        actualDisplay: "Runtime Error",
        error: err instanceof Error ? err.message : String(err),
        durationMs: Math.max(0.01, Number((t1 - t0).toFixed(2))),
        isEdgeCase: tc.isEdgeCase,
      });
    }
  }

  return {
    allPassed: passedCount === spec.testCases.length && spec.testCases.length > 0,
    passedCount,
    totalCount: spec.testCases.length,
    results,
    logs,
  };
}
