# 🚀 DSA Visualizer — Interactive Algorithm Visualization Platform

<div align="center">

[![CI](https://github.com/vuloc080611/DSA-Visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/vuloc080611/DSA-Visualizer/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?style=for-the-badge&logo=vitest)
![Playwright](https://img.shields.io/badge/E2E-Playwright-2EAD33?style=for-the-badge&logo=playwright)

**English** | [Tiếng Việt](README.vi.md)

An interactive web platform visualizing **37 Data Structures & Algorithms** with step-by-step playback, real-time complexity metrics, synchronized C++/Python/TypeScript code highlighting, an algorithm race comparator, interactive quizzes, and a guarded browser code playground.

[🌐 **Live Demo on Vercel**](https://dsa-visualizer-one-beta.vercel.app) • [🧪 **Testing & Safety**](#testing--playground-safety) • [🏗️ **Architecture**](#architecture)

</div>

---

## Preview

| Algorithm Explorer & Filters | Interactive Visualizer Canvas |
| :---: | :---: |
| [![Home Preview](public/screenshots/home-preview.svg)](https://dsa-visualizer-one-beta.vercel.app) | [![Visualizer Preview](public/screenshots/visualizer-preview.svg)](https://dsa-visualizer-one-beta.vercel.app/visualizer/quick-sort) |

---

## Key Features

- **37 Interactive Algorithms across 14 Categories:**
  - **Sorting (7):** Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort, Heap Sort, Counting Sort
  - **Searching (2):** Linear Search, Binary Search
  - **Graphs & Pathfinding (6):** BFS, DFS, Bellman-Ford, Dijkstra, A\*, Topological Sort, Kruskal (DSU)
  - **Trees & Tries (5):** BST, AVL Tree (LL/RR/LR/RL rotations), Tree Traversals, Trie, Segment Tree
  - **Dynamic Programming & Backtracking (4):** 0/1 Knapsack, 1D DP, Longest Common Subsequence (LCS), N-Queens
  - **Arrays, Strings, Linked Lists, Stack/Queue, Hash Table, Heap & Greedy (13):** Two Sum, Sliding Window, Kadane, KMP, Reverse Linked List, Floyd's Cycle Detection, Valid Parentheses, Linear Operations, Hash Table (Chaining & Open Addressing), Min Heap, Interval Scheduling
- **Interactive Playback & Controls:** Play/Pause (`Space`), step forward/backward (`→`/`←`), scrubber timeline, speed control (`0.5x`–`4x`), custom array/grid/target inputs, and pitch-mapped Web Audio feedback.
- **Algorithm Race Mode (`/compare`):** Run sorting algorithms side-by-side on identical datasets with live comparison/swap counters.
- **Interactive Quizzes, Structured Roadmap & Learning Studio (`/learn`, `/roadmap`):** Checkpoint quiz prompts, XP/streak tracking, and interactive coding challenges.
- **Guarded Code Playground (`/playground`):** Write custom JavaScript algorithms with live variable watching, line-synced visualization frames, loop-iteration & wall-clock timeouts, and shadowed host globals.
- **Synchronized Code Panel:** View C++, Python, and TypeScript implementations with step-synchronized active line highlighting.

---

## Architecture

Algorithm step generators are decoupled from React UI components so they can be unit-tested independently in Node without mounting a browser:

```text
DSA-Visualizer/
├── app/                         # Next.js 16 App Router pages (visualizer, compare, playground, learn, roadmap)
├── components/                  # Reusable UI, canvas renderers, playground IDE, and learning studio views
├── hooks/                       # Modular custom React hooks (playback, progress, quiz, challenge)
├── lib/
│   ├── algorithms/              # Pure step generators for all 37 algorithms + unified registry (index.ts)
│   ├── playground/              # Character-aware loop instrumenter, guarded sandboxEngine, presets & benchmarks
│   ├── course/                  # Curriculum lessons & guarded challenge codeRunner
│   └── types.ts                 # Strict TypeScript contracts for steps, graphs, trees, grids, and DP tables
├── tests/
│   ├── algorithms.test.ts       # Correctness & invariant tests across all 37 algorithms
│   └── sandboxSafety.test.ts    # Braced/braceless infinite-loop guards & global shadowing tests
├── e2e/
│   └── dsa-visualizer.spec.ts   # Playwright end-to-end browser tests (playback, lock, challenge, routes)
└── .github/workflows/ci.yml     # Automated typecheck, lint, unit/E2E tests, and production build pipeline
```

---

## Testing & Playground Safety

### Automated Verification
Run all quality gates locally:

```bash
npm install
npm run typecheck   # TypeScript strict mode (`tsc --noEmit`)
npm run lint        # ESLint 9 flat config (`eslint-config-next`)
npm test            # Vitest algorithm correctness & sandbox safety suite
npm run build       # Production Next.js 16 build verification
npm run test:e2e    # Playwright end-to-end browser tests (runs against production build)
```

### Playground Isolation & Termination Guards
Both `lib/playground/sandboxEngine.ts` and `lib/course/codeRunner.ts` apply defense-in-depth guards for client-side educational execution:
- **Character-Aware Loop Instrumentation:** Injects `__tick()` guards into `for`, `while`, and `do...while` loops (including **braceless** `while (true);` and `for (;;);` loops and nested-parenthesis conditions) while skipping string literals and comments.
- **Hard Execution Caps:** Enforces maximum loop iterations (`150,000` ops in Playground / `120,000` in Course Runner), frame cap (`2,000` frames), and wall-clock timeout (`1,200ms` / `1,000ms`).
- **Global Shadowing & Identifier Validation:** Shadows browser/host globals (`window`, `document`, `globalThis`, `fetch`, `localStorage`, `sessionStorage`, `process`, `require`, `Function`, etc.) to `undefined` and validates function names against `/^[a-zA-Z_$][a-zA-Z0-9_$]*$/`.

*(Note: Because code runs client-side in the user's browser for educational visualization, these guards prevent accidental tab freezes and casual global access; they are not intended as a multi-tenant server-side security sandbox.)*

---

## Getting Started

```bash
git clone https://github.com/vuloc080611/DSA-Visualizer.git
cd DSA-Visualizer
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Author

Built by **Vũ Lộc** — Software Engineering Student at IUH ([GitHub](https://github.com/vuloc080611) · [LinkedIn](https://www.linkedin.com/in/locvu110800)).
