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

Watch **37 data structures and algorithms** run step by step on your own arrays, trees and graphs, with the exact line of **Java, C++, Python or TypeScript** highlighted at every step. Free, no sign-up. The interface is in Vietnamese.

[🌐 **Live Demo on Vercel**](https://dsa-visualizer-one-beta.vercel.app) • [🧪 **Testing & Safety**](#testing--playground-safety) • [🏗️ **Architecture**](#architecture)

</div>

---

[![Quick Sort in presentation mode: bars swap while the matching Java line is highlighted](public/screenshots/demo.gif)](https://dsa-visualizer-one-beta.vercel.app/visualizer/quick-sort?play=1)

| Type your own graph | Write and visualize your own code |
| :---: | :---: |
| [![Bellman-Ford on a directed graph with negative weights](public/screenshots/graph.png)](https://dsa-visualizer-one-beta.vercel.app/visualizer/bellman-ford) | [![Playground with an editor beside the animation](public/screenshots/playground.png)](https://dsa-visualizer-one-beta.vercel.app/playground) |

## Try it in one click

- [Quick Sort, already running](https://dsa-visualizer-one-beta.vercel.app/visualizer/quick-sort?play=1)
- [Bellman-Ford catching a negative cycle](https://dsa-visualizer-one-beta.vercel.app/visualizer/bellman-ford?g=A.B.4_B.C.-6_C.A.1&play=1)
- [A BST degenerating into a list](https://dsa-visualizer-one-beta.vercel.app/visualizer/bst?a=1,2,3,4,5,6,7&play=1)

Every link above was made with the **Chia sẻ** (Share) button, which keeps the input and the current step. Teachers can paste one into a slide or an assignment.

---

## Key Features

- **37 Interactive Algorithms across 14 Categories:**
  - **Sorting (7):** Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort, Heap Sort, Counting Sort
  - **Searching (2):** Linear Search, Binary Search
  - **Graphs & Pathfinding (6):** BFS, DFS, Bellman-Ford, Dijkstra, A\*, Topological Sort, Kruskal (DSU)
  - **Trees & Tries (5):** BST, AVL Tree (LL/RR/LR/RL rotations), Tree Traversals, Trie, Segment Tree
  - **Dynamic Programming & Backtracking (4):** 0/1 Knapsack, 1D DP, Longest Common Subsequence (LCS), N-Queens
  - **Arrays, Strings, Linked Lists, Stack/Queue, Hash Table, Heap & Greedy (13):** Two Sum, Sliding Window, Kadane, KMP, Reverse Linked List, Floyd's Cycle Detection, Valid Parentheses, Linear Operations, Hash Table (Chaining & Open Addressing), Min Heap, Interval Scheduling
- **Your own data:** type an array, a search target, tree values or a graph as an edge list (`A B 4`), draw maze walls, or upload `.csv`/`.json`/`.txt`.
- **Playback:** Play/Pause (`Space`), step (`→`/`←`), scrubber, speed (`0.5x`–`4x`), optional sound mapped to the values.
- **Presentation mode:** full screen, large text and code, keyboard driven, for lectures.
- **Links that keep state:** the address restores the input and the exact step.
- **Algorithm Race Mode (`/compare`):** Run sorting algorithms side-by-side on identical datasets with live comparison/swap counters.
- **Interactive Quizzes, Structured Roadmap & Learning Studio (`/learn`, `/roadmap`):** Checkpoint quiz prompts, XP/streak tracking, and interactive coding challenges.
- **Guarded Code Playground (`/playground`):** Write custom JavaScript algorithms with live variable watching, line-synced visualization frames, loop-iteration & wall-clock timeouts, and shadowed host globals.
- **Code that follows the animation:** Java, C++, Python and TypeScript for all 37 algorithms. The highlighted line is defined per language, and the site remembers your choice.
- **Accessible:** keyboard friendly, respects reduced motion, and the main pages are scanned with axe in both themes on every pull request.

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
│   │   └── snippets/            # Java, C++, Python, TypeScript source with per-step line markers
│   ├── graphInput.ts            # Parses, validates and lays out graphs typed by the learner
│   ├── visualizerUrl.ts         # Shareable address ⇄ input and step
│   ├── playground/              # Worker sandbox, loop instrumenter, presets & benchmarks
│   ├── course/                  # Curriculum lessons & guarded challenge codeRunner
│   └── types.ts                 # Strict TypeScript contracts for steps, graphs, trees, grids, and DP tables
├── tests/
│   ├── results.test.ts          # Final result of each animation vs. a brute-force answer on random inputs
│   ├── codeSync.test.ts         # Every step highlights a real line in every language
│   ├── javaSnippets.test.ts     # Compiles the Java shown on the site and checks its results (needs a JDK)
│   └── ...                      # Search, share links, graph input, sandbox safety
├── e2e/
│   └── dsa-visualizer.spec.ts   # Playwright browser tests, including the axe accessibility scan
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
npm test            # Vitest: algorithm results, code sync, sandbox safety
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

## Contributing

Found a wrong step or a confusing explanation? [Open an issue](https://github.com/vuloc080611/DSA-Visualizer/issues) with the page link: it already contains the input and the step.

To fix a snippet, edit `lib/algorithms/snippets/`. A trailing `//@4` (`#@4` in Python) marks the line highlighted by steps whose `codeLine` is 4. The tests tell you if a step loses its line.

---

## Author

Built by **Vũ Lộc** — Software Engineering Student at IUH ([GitHub](https://github.com/vuloc080611) · [LinkedIn](https://www.linkedin.com/in/locvu110800)).

Licensed under [MIT](LICENSE).
