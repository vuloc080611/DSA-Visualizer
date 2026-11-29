"use client";

import { AlertCircle, Terminal, Eye, Trash2, Activity, ArrowRight } from "lucide-react";
import { PlaygroundFrame, PlaygroundLogEntry } from "@/lib/playground/types";

interface PlaygroundDebuggerPanelProps {
  currentFrame?: PlaygroundFrame;
  prevFrame?: PlaygroundFrame;
  compileError: string | null;
  compileErrorLine?: number;
  stats: {
    stepsCount: number;
    comparisons: number;
    swaps: number;
    returnValue?: unknown;
  };
  durationMs: number;
  logs: PlaygroundLogEntry[];
  onClearLogs: () => void;
  onJumpToStep: (stepIndex: number) => void;
}

export function PlaygroundDebuggerPanel({
  currentFrame,
  prevFrame,
  compileError,
  compileErrorLine,
  stats,
  durationMs,
  logs,
  onClearLogs,
  onJumpToStep,
}: PlaygroundDebuggerPanelProps) {
  const varsEntries = Object.entries(currentFrame?.vars || {});
  const prevVars = prevFrame?.vars || {};

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-4">
      {/* Compile / Runtime Error Banner */}
      {compileError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-0.5 min-w-0">
            <p className="font-bold">
              Lỗi thực thi JavaScript{compileErrorLine ? ` (tại dòng ${compileErrorLine})` : ""}:
            </p>
            <p className="font-mono break-words">{compileError}</p>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
          <p className="text-slate-400 text-[10px] uppercase font-bold">Khung hình</p>
          <p className="font-mono font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
            {stats.stepsCount}
          </p>
        </div>
        <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
          <p className="text-amber-600 dark:text-amber-400 text-[10px] uppercase font-bold">So sánh</p>
          <p className="font-mono font-extrabold text-amber-700 dark:text-amber-300 text-sm sm:text-base">
            {stats.comparisons}
          </p>
        </div>
        <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60">
          <p className="text-rose-600 dark:text-rose-400 text-[10px] uppercase font-bold">Thao tác</p>
          <p className="font-mono font-extrabold text-rose-700 dark:text-rose-300 text-sm sm:text-base">
            {stats.swaps}
          </p>
        </div>
        <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
          <p className="text-emerald-600 dark:text-emerald-400 text-[10px] uppercase font-bold">Thời gian</p>
          <p className="font-mono font-extrabold text-emerald-700 dark:text-emerald-300 text-sm sm:text-base">
            {durationMs}ms
          </p>
        </div>
      </div>

      {/* Live Variable Watch Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs px-0.5">
          <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-amber-500" />
            <span>Theo dõi biến trực tiếp (Variable Watch)</span>
          </span>
          {currentFrame?.line && (
            <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/25 font-bold">
              Dòng #{currentFrame.line}
            </span>
          )}
        </div>

        {varsEntries.length === 0 ? (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-dashed border-slate-200 dark:border-slate-800 px-3 py-2.5 text-[11px] text-slate-400 font-mono">
            // Truyền vars: &#123; i, j &#125; hoặc gọi viz.watch(&#123; ... &#125;) để soi biến từng bước
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {varsEntries.map(([name, val]) => {
              const changed = prevFrame !== undefined && prevVars[name] !== val;
              return (
                <div
                  key={name}
                  className={`px-2.5 py-1.5 rounded-xl border font-mono text-xs flex items-center gap-1.5 transition-all ${
                    changed
                      ? "bg-amber-500/15 border-amber-400 text-amber-800 dark:text-amber-200 shadow-xs ring-1 ring-amber-400/30"
                      : "bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">{name}:</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{val}</span>
                  {changed && <Activity className="w-3 h-3 text-amber-500 animate-pulse" />}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Synced Console Sandbox Drawer */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-semibold px-0.5">
          <span className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-emerald-500" />
            <span>Console Sandbox ({logs.length})</span>
            <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">
              • Bấm vào log để nhảy tới bước tương ứng
            </span>
          </span>
          <button
            type="button"
            onClick={onClearLogs}
            className="text-[11px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>Xóa log</span>
          </button>
        </div>

        <div className="h-32 overflow-y-auto rounded-xl bg-slate-950 p-2.5 font-mono text-[11px] text-slate-300 space-y-1 border border-slate-800">
          {logs.length === 0 ? (
            <p className="text-slate-500 italic">// Chưa có log nào từ console.log()</p>
          ) : (
            logs.map((lg, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onJumpToStep(lg.stepIndex)}
                className="w-full text-left flex items-start gap-2 px-1.5 py-0.5 rounded hover:bg-slate-800/80 transition-colors cursor-pointer group"
                title={`Nhảy tới Bước ${lg.stepIndex + 1}`}
              >
                <span className="text-slate-600 text-[10px] shrink-0">{lg.timestamp}</span>
                {lg.type === "log" && (
                  <span className="px-1.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] shrink-0 flex items-center gap-0.5">
                    @{lg.stepIndex + 1}
                    <ArrowRight className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                )}
                <span
                  className={`break-words ${
                    lg.type === "error"
                      ? "text-rose-400 font-bold"
                      : lg.type === "warn"
                      ? "text-amber-300"
                      : lg.type === "info"
                      ? "text-sky-400"
                      : "text-emerald-300"
                  }`}
                >
                  {lg.message}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
