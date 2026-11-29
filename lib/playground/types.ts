export type PlaygroundMode = "array" | "grid" | "graph" | "tree" | "linear";

export type ArenaMode = "sandbox" | "bug-hunt" | "quest" | "benchmark";

export type ArrayViewStyle = "bars" | "boxes" | "dots";

export type SoundWaveform = "sine" | "triangle" | "square";

export interface PlaygroundGraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface PlaygroundGraphEdge {
  from: string;
  to: string;
  weight?: number;
}

export interface PlaygroundGraphData {
  nodes: PlaygroundGraphNode[];
  edges: PlaygroundGraphEdge[];
  directed?: boolean;
  startNode?: string;
}

export interface PlaygroundTreeNode {
  value: number | string;
  left?: PlaygroundTreeNode | null;
  right?: PlaygroundTreeNode | null;
}

export interface PlaygroundLinkedNode {
  id: string;
  value: string | number;
  next?: string | null;
}

export interface PlaygroundInputConfig {
  array: number[];
  target?: number;
  gridRows: number;
  gridCols: number;
  gridStart: [number, number];
  gridEnd: [number, number];
  gridWalls: [number, number][];
  gridValues?: (number | string)[][];
  graph: PlaygroundGraphData;
  treeValues: number[];
  linearItems: string[];
}

export interface PlaygroundFrame {
  stepIndex: number;
  mode: PlaygroundMode;
  description: string;
  line?: number;
  vars?: Record<string, string>;

  // Array / Sorting / Searching / Two Pointers / Sliding Window
  array?: number[];
  highlights?: number[];
  swapping?: number[];
  sorted?: number[];
  pivot?: number;
  target?: number;
  window?: [number, number];
  pointers?: Record<string, number>;

  // 2D Grid / Maze / DP Matrix
  grid?: (number | string)[][];
  gridStart?: [number, number];
  gridEnd?: [number, number];
  gridWalls?: [number, number][];
  gridCurrent?: [number, number];
  gridVisited?: [number, number][];
  gridFrontier?: [number, number][];
  gridPath?: [number, number][];
  gridHighlights?: [number, number][];

  // Graph Network
  graph?: PlaygroundGraphData;
  graphCurrent?: string;
  graphVisited?: string[];
  graphFrontier?: string[];
  graphPath?: string[];
  graphActiveEdge?: [string, string];
  graphVisitedEdges?: [string, string][];
  graphDistances?: Record<string, number | string>;

  // Binary Tree / Heap
  tree?: PlaygroundTreeNode | null;
  heapArray?: number[];
  treeActive?: (string | number)[];
  treeVisited?: (string | number)[];
  treeFound?: string | number;
  treeSwapIndices?: [number, number];

  // Linear DS: Stack / Queue / Linked List
  linearKind?: "stack" | "queue" | "linked-list" | "stack-queue";
  stack?: (string | number)[];
  queue?: (string | number)[];
  list?: PlaygroundLinkedNode[];
  listPointers?: Record<string, string | number | null>;
  linearAction?: string;
  linearHighlightIndex?: number;
}

export interface PlaygroundLogEntry {
  type: "info" | "log" | "warn" | "error";
  message: string;
  timestamp: string;
  stepIndex: number;
  line?: number;
}

export interface PlaygroundExecutionResult {
  success: boolean;
  frames: PlaygroundFrame[];
  logs: PlaygroundLogEntry[];
  compileError: string | null;
  compileErrorLine?: number;
  durationMs: number;
  stats: {
    stepsCount: number;
    comparisons: number;
    swaps: number;
    returnValue?: unknown;
  };
}

export interface PlaygroundPreset {
  id: string;
  title: string;
  mode: PlaygroundMode;
  difficulty: "Cơ bản" | "Trung bình" | "Nâng cao";
  badge: string;
  description: string;
  code: string;
  defaultInput: Partial<PlaygroundInputConfig>;
  tags: string[];
  relatedAlgorithmIds?: string[];
  defaultArrayView?: ArrayViewStyle;
}

export interface PlaygroundTestCase {
  name: string;
  inputArgs: unknown[];
  expected: unknown;
  target?: number;
  isEdgeCase?: boolean;
  maxSwaps?: number;
}

export interface PlaygroundChallengeTask {
  id: string;
  kind: "bug-hunt" | "quest";
  title: string;
  mode: PlaygroundMode;
  difficulty: "Dễ" | "Vừa" | "Khó";
  summary: string;
  bugClue: string;
  hint: string;
  starterCode: string;
  solutionCode: string;
  functionName: string;
  defaultInput: Partial<PlaygroundInputConfig>;
  testCases: PlaygroundTestCase[];
}

export interface ChallengeCheckCaseResult {
  name: string;
  passed: boolean;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
  durationMs: number;
  isEdgeCase?: boolean;
  swapsUsed?: number;
  maxSwaps?: number;
}

export interface PlaygroundChallengeRunResult {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  results: ChallengeCheckCaseResult[];
  compileError?: string;
}

export interface SavedPlaygroundSnippet {
  id: string;
  title: string;
  mode: PlaygroundMode;
  code: string;
  updatedAt: string;
}

export interface BenchmarkPoint {
  size: number;
  userMs: number;
  userComparisons: number;
  userSwaps: number;
  refMs: number;
  refComparisons: number;
  refSwaps: number;
}

export interface BenchmarkReport {
  referenceId: string;
  referenceName: string;
  arrayType: "random" | "nearly" | "reversed";
  points: BenchmarkPoint[];
  error?: string;
}
