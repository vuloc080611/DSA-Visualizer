import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { ALGORITHMS } from "@/lib/algorithms";

const hasJdk = spawnSync("javac", ["-version"]).status === 0;

// What the page takes for granted around a snippet, the way LeetCode does.
const PRELUDE = `import java.util.*;
public class Snippets {
  static class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }
  static class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }
`;
const WRAP: Record<string, (code: string) => string> = {
  "linear-ops": (code) => `void demo() {\n${code}\n}`,
  "avl-tree": (code) => `class Node { int val, height = 1; Node left, right; Node(int v) { val = v; } }\n${code}`,
};

it.skipIf(!hasJdk)("the Java shown for every algorithm compiles and gives correct results", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "dsa-java-"));
  try {
    const classes = ALGORITHMS.map(({ id, code }) => {
      const body = WRAP[id]?.(code.java) ?? code.java;
      return `  static class S_${id.replace(/-/g, "_")} {\n${body}\n  }\n`;
    });
    const checks = readFileSync(path.join(__dirname, "java/checks.txt"), "utf8");
    writeFileSync(path.join(dir, "Snippets.java"), `${PRELUDE}${classes.join("")}${checks}}\n`);

    const compiled = spawnSync("javac", ["-encoding", "UTF-8", "-d", dir, path.join(dir, "Snippets.java")], { encoding: "utf8" });
    expect(compiled.status, compiled.stderr).toBe(0);
    expect(execFileSync("java", ["-cp", dir, "Snippets"], { encoding: "utf8" })).toMatch(/^OK \d+/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);
