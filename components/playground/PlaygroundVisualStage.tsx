"use client";

import { useMemo } from "react";
import {
  ArrayViewStyle,
  PlaygroundFrame,
  PlaygroundGraphData,
  PlaygroundTreeNode,
} from "@/lib/playground/types";
import { ArrowRight, BarChart2, Box, Dot, Flag, Layers, Sparkles } from "lucide-react";

interface PlaygroundVisualStageProps {
  frame: PlaygroundFrame;
  arrayView: ArrayViewStyle;
  onArrayViewChange: (view: ArrayViewStyle) => void;
  onToggleGridWall?: (row: number, col: number) => void;
  canEditGrid?: boolean;
}

function sameCoord(a?: [number, number], b?: [number, number]) {
  return !!a && !!b && a[0] === b[0] && a[1] === b[1];
}

function hasCoord(list: [number, number][] | undefined, r: number, c: number) {
  return !!list?.some(([lr, lc]) => lr === r && lc === c);
}

export function PlaygroundVisualStage({
  frame,
  arrayView,
  onArrayViewChange,
  onToggleGridWall,
  canEditGrid,
}: PlaygroundVisualStageProps) {
  if (frame.mode === "grid" || frame.grid) {
    return (
      <GridStage
        frame={frame}
        onToggleGridWall={onToggleGridWall}
        canEditGrid={canEditGrid}
      />
    );
  }

  if (frame.mode === "graph" || frame.graph) {
    return <GraphStage frame={frame} />;
  }

  if (frame.mode === "tree" || frame.tree !== undefined || frame.heapArray !== undefined) {
    return <TreeStage frame={frame} />;
  }

  if (frame.mode === "linear" || frame.linearKind !== undefined) {
    return <LinearStage frame={frame} />;
  }

  return (
    <ArrayStage
      frame={frame}
      arrayView={arrayView}
      onArrayViewChange={onArrayViewChange}
    />
  );
}

// ==================== 1. ARRAY STAGE (BARS / BOXES / DOTS + NEGATIVES + POINTERS) ====================
function ArrayStage({
  frame,
  arrayView,
  onArrayViewChange,
}: {
  frame: PlaygroundFrame;
  arrayView: ArrayViewStyle;
  onArrayViewChange: (view: ArrayViewStyle) => void;
}) {
  const arr = frame.array || [];
  const validNums = arr.filter((v) => typeof v === "number" && !Number.isNaN(v));
  const minVal = validNums.length ? Math.min(...validNums, 0) : 0;
  const maxVal = validNums.length ? Math.max(...validNums, 10) : 100;
  const hasNegatives = minVal < 0;
  const span = Math.max(maxVal - minVal, 1);
  const zeroPercentFromBottom = ((0 - minVal) / span) * 100;

  // Map index -> list of pointer names ("L", "mid", "R", etc.)
  const pointersByIndex = useMemo(() => {
    const map: Record<number, string[]> = {};
    if (!frame.pointers) return map;
    for (const [label, idx] of Object.entries(frame.pointers)) {
      if (typeof idx === "number" && !Number.isNaN(idx)) {
        if (!map[idx]) map[idx] = [];
        map[idx].push(label);
      }
    }
    return map;
  }, [frame.pointers]);

  return (
    <div className="space-y-3">
      {/* Top Sub-bar: Target / Window Badges + View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {frame.target !== undefined && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
              Target: {frame.target}
            </span>
          )}
          {frame.window && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30">
              Window [{frame.window[0]}..{frame.window[1]}]
            </span>
          )}
          {hasNegatives && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-500 border border-purple-500/25">
              Hỗ trợ số âm
            </span>
          )}
        </div>

        {/* Array View Mode Toggle */}
        <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold">
          {(
            [
              ["bars", "Cột", BarChart2],
              ["boxes", "Ô & Trỏ", Box],
              ["dots", "Điểm", Dot],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => onArrayViewChange(id)}
              className={`px-2 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                arrayView === id
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stage Area */}
      <div className="relative h-64 sm:h-72 w-full rounded-xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/80 p-3 flex flex-col justify-between overflow-hidden select-none">
        {arr.length === 0 ? (
          <div className="m-auto text-xs text-slate-400 font-mono">Mảng rỗng</div>
        ) : arrayView === "boxes" ? (
          <div className="my-auto w-full overflow-x-auto no-scrollbar py-3">
            <div className="flex items-center justify-center gap-1.5 min-w-max px-2">
              {arr.map((val, idx) => {
                const isNaNVal = typeof val !== "number" || Number.isNaN(val);
                const isSorted = frame.sorted?.includes(idx);
                const isSwapping = frame.swapping?.includes(idx);
                const isPivot = frame.pivot === idx;
                const isHighlight = frame.highlights?.includes(idx);
                const inWindow = frame.window && idx >= frame.window[0] && idx <= frame.window[1];
                const ptrs = pointersByIndex[idx] || [];

                let boxClass = "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100";
                if (isNaNVal) boxClass = "bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse";
                else if (isSorted) boxClass = "bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300";
                else if (isSwapping) boxClass = "bg-rose-500/20 border-rose-500 text-rose-600 dark:text-rose-300 -translate-y-1.5 shadow-md";
                else if (isPivot) boxClass = "bg-purple-500/20 border-purple-500 text-purple-600 dark:text-purple-300";
                else if (isHighlight) boxClass = "bg-amber-400/25 border-amber-500 text-amber-700 dark:text-amber-300 -translate-y-0.5";
                else if (inWindow) boxClass = "bg-sky-500/10 border-sky-400/60 text-slate-800 dark:text-slate-100";

                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    {/* Pointers above box */}
                    <div className="min-h-[20px] flex flex-wrap justify-center gap-0.5">
                      {ptrs.map((p) => (
                        <span
                          key={p}
                          className="px-1.5 py-[1px] rounded bg-amber-500 text-slate-950 font-mono text-[10px] font-extrabold leading-tight shadow-xs"
                        >
                          {p}
                        </span>
                      ))}
                    </div>

                    <div
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 font-mono font-extrabold text-sm flex items-center justify-center transition-transform duration-150 ${boxClass}`}
                    >
                      {isNaNVal ? "NaN!" : val}
                    </div>

                    <span className="text-[10px] font-mono text-slate-400">[{idx}]</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : arrayView === "dots" ? (
          <div className="relative flex-1 w-full flex items-end justify-center gap-1 sm:gap-2 pb-6 pt-6">
            {hasNegatives && (
              <div
                style={{ bottom: `calc(${zeroPercentFromBottom * 0.78 + 10}% )` }}
                className="absolute inset-x-0 border-t border-dashed border-slate-400/50 pointer-events-none"
              />
            )}
            {arr.map((val, idx) => {
              const isNaNVal = typeof val !== "number" || Number.isNaN(val);
              const isSorted = frame.sorted?.includes(idx);
              const isSwapping = frame.swapping?.includes(idx);
              const isPivot = frame.pivot === idx;
              const isHighlight = frame.highlights?.includes(idx);
              const ptrs = pointersByIndex[idx] || [];
              const ratio = isNaNVal ? 0.5 : (val - minVal) / span;
              const bottomPct = Math.max(8, Math.min(88, ratio * 78 + 10));

              let dotColor = "bg-slate-400 dark:bg-slate-500";
              if (isNaNVal) dotColor = "bg-rose-500 ring-2 ring-rose-300";
              else if (isSorted) dotColor = "bg-emerald-500 shadow-lg shadow-emerald-500/40";
              else if (isSwapping) dotColor = "bg-rose-500 scale-125 shadow-lg shadow-rose-500/40";
              else if (isPivot) dotColor = "bg-purple-500 scale-110";
              else if (isHighlight) dotColor = "bg-amber-400 scale-110";

              return (
                <div key={idx} className="relative flex-1 h-full max-w-[38px] flex flex-col items-center justify-end">
                  <div
                    style={{ bottom: `${bottomPct}%` }}
                    className={`absolute w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-all duration-150 ${dotColor}`}
                    title={`arr[${idx}] = ${val}`}
                  />
                  {ptrs.length > 0 && (
                    <span className="text-[9px] font-mono font-bold text-amber-500 mb-3 truncate max-w-full">
                      {ptrs.join(",")}
                    </span>
                  )}
                  <span className="text-[9px] font-mono text-slate-400">
                    {isNaNVal ? "NaN" : val}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          /* Default: Bars Chart supporting negative & positive values + pointers */
          <div className="relative flex-1 w-full flex items-end justify-center gap-1 sm:gap-1.5 pt-5 pb-1">
            {arr.map((val, idx) => {
              const isNaNVal = typeof val !== "number" || Number.isNaN(val);
              const isSorted = frame.sorted?.includes(idx);
              const isSwapping = frame.swapping?.includes(idx);
              const isPivot = frame.pivot === idx;
              const isHighlight = frame.highlights?.includes(idx);
              const inWindow = frame.window && idx >= frame.window[0] && idx <= frame.window[1];
              const ptrs = pointersByIndex[idx] || [];

              let barBg = "bg-slate-400 dark:bg-slate-600";
              if (isNaNVal) barBg = "bg-rose-500/80 ring-2 ring-rose-400";
              else if (isSorted) barBg = "bg-emerald-500 shadow-md shadow-emerald-500/20";
              else if (isSwapping) barBg = "bg-rose-500 shadow-md shadow-rose-500/30";
              else if (isPivot) barBg = "bg-purple-500 shadow-md shadow-purple-500/25";
              else if (isHighlight) barBg = "bg-amber-400 shadow-md shadow-amber-400/25";
              else if (inWindow) barBg = "bg-sky-500/80 dark:bg-sky-500/70";
              else if (!isNaNVal && val < 0) barBg = "bg-indigo-400 dark:bg-indigo-500/80";

              // Scale cleanly for positive-only OR mixed negative/positive arrays
              const safeVal = isNaNVal ? 0 : val;
              const heightPercent = hasNegatives
                ? Math.max((Math.abs(safeVal) / Math.max(Math.abs(maxVal), Math.abs(minVal), 1)) * 75, 14)
                : Math.max((safeVal / Math.max(maxVal, 1)) * 84, 12);

              return (
                <div
                  key={idx}
                  className={`flex-1 flex flex-col items-center justify-end h-full max-w-[44px] min-w-[6px] transition-transform duration-150 ${
                    isSwapping ? "-translate-y-1.5" : isHighlight ? "-translate-y-0.5" : ""
                  }`}
                >
                  {ptrs.length > 0 && (
                    <span className="px-1 rounded bg-amber-500 text-slate-950 font-mono text-[9px] font-extrabold leading-tight mb-0.5 truncate max-w-full">
                      {ptrs.join(",")}
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-mono font-bold mb-0.5 ${
                      isNaNVal
                        ? "text-rose-500"
                        : safeVal < 0
                        ? "text-indigo-400"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {isNaNVal ? "NaN!" : val}
                  </span>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full rounded-t-lg transition-[height,background-color] duration-150 ${barBg} ${
                      !isNaNVal && safeVal < 0 ? "opacity-80 border-b-2 border-indigo-300" : ""
                    }`}
                  />
                  <span className="text-[9px] font-mono text-slate-400 mt-1">
                    {arr.length <= 16 ? `[${idx}]` : idx}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== 2. 2D GRID / DP MATRIX STAGE ====================
function GridStage({
  frame,
  onToggleGridWall,
  canEditGrid,
}: {
  frame: PlaygroundFrame;
  onToggleGridWall?: (row: number, col: number) => void;
  canEditGrid?: boolean;
}) {
  const grid = frame.grid || [];
  const cols = grid[0]?.length || 1;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2 text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Start
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> End
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" /> Đang xét
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500" /> Frontier
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-700" /> Tường
          </span>
        </div>
        {canEditGrid && (
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
            Bấm vào ô trống để vẽ/xóa tường
          </span>
        )}
      </div>

      <div className="rounded-xl bg-slate-950 p-3 border border-slate-800 overflow-x-auto flex items-center justify-center min-h-[256px]">
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(26px, 34px))` }}
        >
          {grid.map((row, r) =>
            row.map((cellVal, c) => {
              const isStart = sameCoord(frame.gridStart, [r, c]);
              const isEnd = sameCoord(frame.gridEnd, [r, c]);
              const isWall = cellVal === "#" || hasCoord(frame.gridWalls, r, c);
              const isCurrent = sameCoord(frame.gridCurrent, [r, c]);
              const isPath = hasCoord(frame.gridPath, r, c);
              const isFrontier = hasCoord(frame.gridFrontier, r, c);
              const isVisited = hasCoord(frame.gridVisited, r, c);
              const isHighlight = hasCoord(frame.gridHighlights, r, c);

              let cellCls = "bg-slate-900 border-slate-800 text-slate-400";
              if (isWall) cellCls = "bg-slate-700 border-slate-600 text-slate-400";
              else if (isStart) cellCls = "bg-emerald-500 border-emerald-300 text-slate-950 font-extrabold";
              else if (isEnd) cellCls = "bg-rose-500 border-rose-300 text-white font-extrabold";
              else if (isCurrent) cellCls = "bg-amber-400 border-amber-200 text-slate-950 font-extrabold scale-105 shadow-md";
              else if (isPath) cellCls = "bg-emerald-400/90 border-emerald-200 text-slate-950 font-bold";
              else if (isHighlight) cellCls = "bg-amber-500/30 border-amber-400 text-amber-200";
              else if (isFrontier) cellCls = "bg-cyan-500/35 border-cyan-400 text-cyan-200";
              else if (isVisited) cellCls = "bg-indigo-500/30 border-indigo-500/50 text-indigo-200";

              const label = isStart
                ? "S"
                : isEnd
                ? "E"
                : isWall
                ? ""
                : cellVal !== 0 && cellVal !== undefined
                ? String(cellVal)
                : "";

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={!canEditGrid || isStart || isEnd}
                  onClick={() => onToggleGridWall?.(r, c)}
                  title={`(${r}, ${c})${cellVal !== undefined ? ` = ${cellVal}` : ""}`}
                  className={`h-7 sm:h-8 rounded-md border font-mono text-[11px] flex items-center justify-center transition-colors duration-150 ${cellCls} ${
                    canEditGrid && !isStart && !isEnd ? "cursor-pointer hover:ring-1 hover:ring-emerald-400" : "cursor-default"
                  }`}
                >
                  {label}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== 3. GRAPH NETWORK STAGE ====================
function GraphStage({ frame }: { frame: PlaygroundFrame }) {
  const graph: PlaygroundGraphData = frame.graph || { nodes: [], edges: [] };
  const visited = frame.graphVisited || [];
  const frontier = frame.graphFrontier || [];
  const path = frame.graphPath || [];
  const distances = frame.graphDistances || {};

  return (
    <div className="space-y-3">
      <div className="w-full h-64 rounded-xl bg-slate-950 border border-slate-800 p-2 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 600 320" className="w-full h-full">
          <defs>
            <marker id="pg-arrow" markerWidth="8" markerHeight="8" refX="22" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#64748b" />
            </marker>
          </defs>

          {/* Edges */}
          {graph.edges.map((edge, idx) => {
            const u = graph.nodes.find((n) => n.id === edge.from);
            const v = graph.nodes.find((n) => n.id === edge.to);
            if (!u || !v) return null;

            const isActive =
              (frame.graphActiveEdge?.[0] === edge.from && frame.graphActiveEdge?.[1] === edge.to) ||
              (!graph.directed &&
                frame.graphActiveEdge?.[0] === edge.to &&
                frame.graphActiveEdge?.[1] === edge.from);

            const isVisitedEdge = frame.graphVisitedEdges?.some(
              ([a, b]) => (a === edge.from && b === edge.to) || (!graph.directed && a === edge.to && b === edge.from)
            );

            const mx = (u.x + v.x) / 2;
            const my = (u.y + v.y) / 2;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={u.x}
                  y1={u.y}
                  x2={v.x}
                  y2={v.y}
                  stroke={isActive ? "#f59e0b" : isVisitedEdge ? "#10b981" : "#334155"}
                  strokeWidth={isActive ? 3.5 : isVisitedEdge ? 2.5 : 1.75}
                  strokeDasharray={isActive ? "6 4" : undefined}
                  markerEnd={graph.directed ? "url(#pg-arrow)" : undefined}
                />
                {edge.weight !== undefined && (
                  <g>
                    <circle cx={mx} cy={my} r="10" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                    <text
                      x={mx}
                      y={my + 3.5}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#94a3b8"
                      fontFamily="monospace"
                    >
                      {edge.weight}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {graph.nodes.map((node) => {
            const isCurr = frame.graphCurrent === node.id;
            const isPath = path.includes(node.id);
            const isVis = visited.includes(node.id);
            const isFront = frontier.includes(node.id);

            const fill = isCurr
              ? "#f59e0b"
              : isPath
              ? "#10b981"
              : isFront
              ? "#06b6d4"
              : isVis
              ? "#34d399"
              : "#1e293b";

            const textColor = isCurr || isPath || isFront || isVis ? "#020617" : "#f8fafc";

            return (
              <g key={node.id}>
                {isCurr && (
                  <circle cx={node.x} cy={node.y} r="27" fill="none" stroke="#f59e0b" strokeWidth="2" opacity="0.5" />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="20"
                  fill={fill}
                  stroke={isCurr ? "#fef3c7" : "#475569"}
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="bold"
                  fill={textColor}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Queue / Distances Ribbon */}
      {(frontier.length > 0 || Object.keys(distances).length > 0 || visited.length > 0) && (
        <div className="flex flex-wrap gap-2 text-[11px] font-mono">
          {frontier.length > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-300">
              Frontier: [{frontier.join(", ")}]
            </span>
          )}
          {visited.length > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300">
              Visited: {visited.join(" → ")}
            </span>
          )}
          {Object.keys(distances).length > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
              dist: {Object.entries(distances).map(([k, v]) => `${k}:${v}`).join(" ")}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ==================== 4. BINARY TREE & MIN-HEAP STAGE ====================
interface PositionedTreeNode {
  key: string;
  value: string | number;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
  heapIndex?: number;
}

function layoutBinaryTree(root: PlaygroundTreeNode | null | undefined): PositionedTreeNode[] {
  if (!root) return [];
  const res: PositionedTreeNode[] = [];
  let seq = 0;

  const walk = (
    node: PlaygroundTreeNode,
    minX: number,
    maxX: number,
    depth: number,
    px?: number,
    py?: number
  ) => {
    const x = (minX + maxX) / 2;
    const y = 40 + depth * 64;
    res.push({ key: `${node.value}-${seq++}`, value: node.value, x, y, parentX: px, parentY: py });
    if (node.left) walk(node.left, minX, x, depth + 1, x, y);
    if (node.right) walk(node.right, x, maxX, depth + 1, x, y);
  };

  walk(root, 30, 570, 0);
  return res;
}

function TreeStage({ frame }: { frame: PlaygroundFrame }) {
  const heapArr = frame.heapArray;

  const nodes: PositionedTreeNode[] = useMemo(() => {
    if (heapArr) {
      const list: PositionedTreeNode[] = [];
      heapArr.forEach((val, idx) => {
        const level = Math.floor(Math.log2(idx + 1));
        const pos = idx - (Math.pow(2, level) - 1);
        const total = Math.pow(2, level);
        const segW = 600 / total;
        const x = segW * pos + segW / 2;
        const y = 42 + level * 64;
        const parentIdx = idx > 0 ? Math.floor((idx - 1) / 2) : undefined;
        const parent = parentIdx !== undefined ? list[parentIdx] : undefined;
        list.push({
          key: `h-${idx}`,
          value: val,
          x,
          y,
          parentX: parent?.x,
          parentY: parent?.y,
          heapIndex: idx,
        });
      });
      return list;
    }
    return layoutBinaryTree(frame.tree);
  }, [heapArr, frame.tree]);

  return (
    <div className="space-y-3">
      <div className="w-full h-60 rounded-xl bg-slate-950 border border-slate-800 p-2 flex items-center justify-center overflow-hidden">
        {nodes.length === 0 ? (
          <div className="text-xs text-slate-500 font-mono">Cây rỗng (Empty Tree)</div>
        ) : (
          <svg viewBox="0 0 600 260" className="w-full h-full">
            {nodes.map((node) =>
              node.parentX !== undefined && node.parentY !== undefined ? (
                <line
                  key={`e-${node.key}`}
                  x1={node.parentX}
                  y1={node.parentY}
                  x2={node.x}
                  y2={node.y}
                  stroke="#334155"
                  strokeWidth="2"
                />
              ) : null
            )}

            {nodes.map((node) => {
              const isSwap =
                node.heapIndex !== undefined && frame.treeSwapIndices?.includes(node.heapIndex);
              const isFound = frame.treeFound !== undefined && frame.treeFound === node.value;
              const isActive =
                frame.treeActive?.includes(node.value) ||
                (node.heapIndex !== undefined && frame.treeActive?.includes(node.heapIndex));
              const isVisited = frame.treeVisited?.includes(node.value);

              const fill = isFound
                ? "#10b981"
                : isSwap
                ? "#f43f5e"
                : isActive
                ? "#f59e0b"
                : isVisited
                ? "#06b6d4"
                : "#1e293b";

              const textColor = isFound || isSwap || isActive || isVisited ? "#020617" : "#f8fafc";

              return (
                <g key={node.key}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="19"
                    fill={fill}
                    stroke={isActive || isSwap ? "#fde68a" : "#475569"}
                    strokeWidth="2"
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="bold"
                    fill={textColor}
                    fontFamily="monospace"
                  >
                    {String(node.value)}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Heap array strip when Heap mode is used */}
      {heapArr && heapArr.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-xs">
          <span className="text-slate-400 mr-1 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-emerald-500" />
            Mảng Heap:
          </span>
          {heapArr.map((val, idx) => {
            const isSwap = frame.treeSwapIndices?.includes(idx);
            const isAct = frame.treeActive?.includes(idx);
            return (
              <div
                key={idx}
                className={`px-2.5 py-1 rounded-lg border font-bold ${
                  isSwap
                    ? "bg-rose-500/20 border-rose-500 text-rose-400"
                    : isAct
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                    : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                }`}
              >
                <span className="text-[10px] text-slate-400 mr-1">[{idx}]</span>
                {val}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ==================== 5. LINEAR DS (STACK / QUEUE / LINKED LIST) ====================
function LinearStage({ frame }: { frame: PlaygroundFrame }) {
  const kind = frame.linearKind || (frame.list ? "linked-list" : frame.queue ? "queue" : "stack");

  return (
    <div className="space-y-3">
      {frame.linearAction && (
        <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs">
          <span className="text-slate-500 flex items-center gap-1.5 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            Thao tác:
          </span>
          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
            {frame.linearAction}
          </span>
        </div>
      )}

      <div className="min-h-[224px] rounded-xl bg-slate-950 border border-slate-800 p-4 flex items-center justify-center overflow-x-auto">
        {kind === "linked-list" && frame.list ? (
          <div className="flex flex-wrap items-center justify-center gap-2 py-4">
            {frame.list.map((node, idx) => {
              const pointersHere = Object.entries(frame.listPointers || {})
                .filter(([, targetId]) => targetId === node.id)
                .map(([pName]) => pName);

              const nextNodeExists = node.next && frame.list?.some((n) => n.id === node.next);

              return (
                <div key={node.id} className="flex items-center gap-2">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="min-h-[20px] flex flex-wrap justify-center gap-1">
                      {pointersHere.map((p) => (
                        <span
                          key={p}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                            p === "curr"
                              ? "bg-amber-400 text-slate-950"
                              : p === "prev"
                              ? "bg-emerald-400 text-slate-950"
                              : p === "head"
                              ? "bg-sky-400 text-slate-950"
                              : "bg-purple-400 text-slate-950"
                          }`}
                        >
                          {p}
                        </span>
                      ))}
                    </div>

                    <div
                      className={`px-3.5 py-2.5 rounded-xl border-2 font-mono text-sm font-bold flex items-center gap-2 ${
                        pointersHere.includes("curr")
                          ? "bg-amber-500/20 border-amber-400 text-amber-200"
                          : pointersHere.includes("prev")
                          ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                          : "bg-slate-900 border-slate-700 text-slate-100"
                      }`}
                    >
                      <span>{String(node.value)}</span>
                      <span className="text-[10px] text-slate-500 border-l border-slate-700 pl-2">
                        → {node.next || "null"}
                      </span>
                    </div>
                  </div>

                  {idx < frame.list!.length - 1 && (
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 ${
                        nextNodeExists ? "text-emerald-400" : "text-slate-700"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ) : kind === "queue" && frame.queue ? (
          <div className="w-full space-y-2">
            <div className="flex justify-between text-[11px] font-mono text-slate-400 px-1">
              <span className="text-emerald-400 font-bold">← FRONT</span>
              <span className="text-cyan-400 font-bold">BACK ←</span>
            </div>
            <div className="min-h-[84px] border-t-4 border-b-4 border-slate-700 bg-slate-900/60 p-3 flex items-center gap-2 overflow-x-auto rounded-lg">
              {frame.queue.length === 0 ? (
                <span className="m-auto text-xs text-slate-500 font-mono">Queue rỗng</span>
              ) : (
                frame.queue.map((item, idx) => (
                  <div
                    key={idx}
                    className={`px-3.5 py-2 rounded-xl font-mono text-sm font-bold border shrink-0 ${
                      idx === 0
                        ? "bg-emerald-500 text-slate-950 border-emerald-300"
                        : "bg-slate-800 text-slate-100 border-slate-700"
                    }`}
                  >
                    {String(item)}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          /* Vertical Stack LIFO */
          <div className="w-48 h-48 border-b-4 border-l-4 border-r-4 border-slate-700 rounded-b-2xl bg-slate-900/50 p-2 flex flex-col-reverse items-center gap-1.5 overflow-y-auto">
            {!frame.stack || frame.stack.length === 0 ? (
              <span className="m-auto text-xs text-slate-500 font-mono">Stack rỗng</span>
            ) : (
              frame.stack.map((item, idx) => {
                const isTop = idx === frame.stack!.length - 1;
                return (
                  <div
                    key={idx}
                    className={`w-full py-1.5 px-3 rounded-lg font-mono text-xs font-bold flex items-center justify-between border ${
                      isTop
                        ? "bg-amber-400 text-slate-950 border-amber-200 shadow-sm"
                        : "bg-slate-800 text-slate-200 border-slate-700"
                    }`}
                  >
                    <span>{String(item)}</span>
                    {isTop && (
                      <span className="text-[9px] px-1 rounded bg-slate-950/20 font-extrabold">TOP</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
