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

### How user code runs
Code from the Playground, the lesson judge and the benchmark never runs on the page itself:

- **Fresh Web Worker per run** (`lib/playground/sandboxClient.ts`): no DOM, cookies or `localStorage`, and the worker is terminated after every run or after 4 seconds, which also stops runaway recursion.
- **Locked-down globals** (`lib/playground/workerLockdown.ts`): `fetch`, `XMLHttpRequest`, `WebSocket`, `indexedDB`, `importScripts` and similar are removed from the worker's global object and its prototypes before user code starts.
- **Loop guards** (`sandboxEngine.ts`, `codeRunner.ts`): iteration, frame and time caps give a readable error with the line number long before the hard timeout.
- **Shared links are inert**: opening `#share=…` shows the code and waits for the reader to press Run. It never overwrites their own draft.

This protects visitors of a site with no accounts or secrets. It is not meant for running untrusted code next to sensitive data; dynamic `import()` for example is not blocked.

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
