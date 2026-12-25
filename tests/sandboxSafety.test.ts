import { describe, expect, it } from "vitest";
import { executePlaygroundCode } from "@/lib/playground/sandboxEngine";
import { DEFAULT_PLAYGROUND_INPUT } from "@/lib/playground/presets";
import { guardInfiniteLoops, runCodeChallenge } from "@/lib/course/codeRunner";
import { CodeChallengeSpec } from "@/lib/course/types";

describe("Playground sandboxEngine safety & isolation", () => {
  it("executes valid user sorting code and records visualization frames", () => {
    const code = `
      function run(arr, viz) {
        const a = [...arr];
        for (let i = 0; i < a.length; i++) {
          for (let j = 0; j < a.length - i - 1; j++) {
            if (a[j] > a[j + 1]) {
              viz.swap(a, j, j + 1, "swap");
            }
          }
        }
        return a;
      }
    `;
    const result = executePlaygroundCode(code, "array", {
      ...DEFAULT_PLAYGROUND_INPUT,
      array: [5, 1, 4, 2, 8],
    });
    expect(result.success).toBe(true);
    expect(result.compileError).toBeNull();
    expect(result.frames.length).toBeGreaterThan(0);
    expect(result.stats.returnValue).toEqual([1, 2, 4, 5, 8]);
  });

  it("terminates braced and braceless infinite loops cleanly", () => {
    const cases = [
      `function run() { while (true) {} }`,
      `function run() { for (;;) {} }`,
      `function run() { do {} while (true); }`,
      `function run() { while (true) ; }`,
      `function run() { for (;;) ; }`,
    ];
    for (const code of cases) {
      const res = executePlaygroundCode(code, "array", DEFAULT_PLAYGROUND_INPUT);
      expect(res.success, `Expected failure for: ${code}`).toBe(false);
      expect(res.compileError, `Expected loop guard error for: ${code}`).toBeTruthy();
    }
  });

  it("shadows sensitive host/browser globals inside playground execution", () => {
    const code = `
      function run() {
        return {
          win: typeof window,
          doc: typeof document,
          g: typeof globalThis,
          f: typeof fetch,
          ls: typeof localStorage,
          proc: typeof process,
          fn: typeof Function,
        };
      }
    `;
    const res = executePlaygroundCode(code, "array", DEFAULT_PLAYGROUND_INPUT);
    expect(res.success).toBe(true);
    expect(res.compileError).toBeNull();
    expect(res.stats.returnValue).toEqual({
      win: "undefined",
      doc: "undefined",
      g: "undefined",
      f: "undefined",
      ls: "undefined",
      proc: "undefined",
      fn: "undefined",
    });
  });

  it("rejects invalid preferredFnName identifiers cleanly without throwing", () => {
    const res = executePlaygroundCode(
      `function run() { return 1; }`,
      "array",
      DEFAULT_PLAYGROUND_INPUT,
      "run; process.exit(1)"
    );
    expect(res.success).toBe(false);
    expect(res.compileError).toMatch(/không hợp lệ/i);
  });
});

describe("Course codeRunner safety & edge cases", () => {
  const sumSpec: CodeChallengeSpec = {
    title: "Sum Array",
    prompt: "Return the sum of elements in arr.",
    functionName: "sumArr",
    starterCode: "function sumArr(arr) { return 0; }",
    solutionCode: "function sumArr(arr) { return arr.reduce((a, b) => a + b, 0); }",
    hints: ["Iterate and accumulate"],
    testCases: [
      { name: "basic", inputArgs: [[1, 2, 3]], expected: 6 },
      { name: "empty", inputArgs: [[]], expected: 0 },
    ],
  };

  it("passes valid solutions including nested parentheses in while conditions and loop strings", () => {
    const code = `
      function sumArr(arr) {
        const note = "while (true) { not a loop }";
        let i = 0;
        let total = 0;
        while ((i < arr.length) && note.length > 0) {
          total += arr[i];
          i++;
        }
        return total;
      }
    `;
    const res = runCodeChallenge(code, sumSpec);
    expect(res.compileError).toBeUndefined();
    expect(res.allPassed).toBe(true);
    expect(res.passedCount).toBe(2);
  });

  it("blocks braceless infinite loops and shadows host globals", () => {
    const infRes = runCodeChallenge(`function sumArr() { while (true) ; }`, sumSpec);
    expect(infRes.allPassed).toBe(false);
    expect(infRes.results[0].error).toMatch(/giới hạn|thời gian/i);

    const globRes = runCodeChallenge(`function sumArr() { return typeof process; }`, {
      ...sumSpec,
      testCases: [{ name: "shadow", inputArgs: [[]], expected: "undefined" }],
    });
    expect(globRes.allPassed).toBe(true);
  });

  it("does not corrupt string literals when instrumenting loops", () => {
    const instrumented = guardInfiniteLoops(`const s = "for (let i=0; i<1; i++) {";`);
    expect(instrumented).toContain(`"for (let i=0; i<1; i++) {"`);
  });
});
