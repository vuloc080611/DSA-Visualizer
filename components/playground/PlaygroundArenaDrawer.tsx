"use client";

import { useState } from "react";
import {
  Bug,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Lightbulb,
  Play,
  Trophy,
  XCircle,
  Gauge,
  AlertTriangle,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  ArenaMode,
  BenchmarkReport,
  PlaygroundChallengeRunResult,
  PlaygroundChallengeTask,
} from "@/lib/playground/types";
import { PLAYGROUND_CHALLENGES } from "@/lib/playground/presets";
import { benchmarkCode, checkPlaygroundChallenge } from "@/lib/playground/sandboxClient";
import { getBenchmarkReferenceAlgorithms } from "@/lib/playground/benchmark";

interface PlaygroundArenaDrawerProps {
  arenaMode: ArenaMode;
  code: string;
  activeTaskId: string;
  solvedTaskIds: string[];
  onSelectTask: (task: PlaygroundChallengeTask) => void;
  onLoadCodeIntoEditor: (nextCode: string) => void;
  onMarkTaskSolved: (taskId: string) => void;
}

export function PlaygroundArenaDrawer({
  arenaMode,
  code,
  activeTaskId,
  solvedTaskIds,
  onSelectTask,
  onLoadCodeIntoEditor,
  onMarkTaskSolved,
}: PlaygroundArenaDrawerProps) {
  const [checkResult, setCheckResult] = useState<PlaygroundChallengeRunResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Benchmark state
  const refAlgs = getBenchmarkReferenceAlgorithms();
  const [refAlgId, setRefAlgId] = useState<string>("merge-sort");
  const [benchArrayType, setBenchArrayType] = useState<"random" | "nearly" | "reversed">("random");
  const [benchReport, setBenchReport] = useState<BenchmarkReport | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  if (arenaMode === "sandbox") return null;

  // ==================== BENCHMARK MODE ====================
  if (arenaMode === "benchmark") {
    const maxOps = benchReport?.points.length
      ? Math.max(
          ...benchReport.points.flatMap((p) => [
            p.userComparisons + p.userSwaps,
            p.refComparisons + p.refSwaps,
          ]),
          10
        )
      : 100;

    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Gauge className="w-4 h-4 text-amber-500" />
              <span>Đo &amp; So sánh Độ phức tạp Thực nghiệm (Big-O Benchmark)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chạy code mảng hiện tại trên các kích thước N = 10, 35, 80, 150 để đọ trực tiếp với thuật toán chuẩn của hệ thống.
            </p>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={async () => {
              setIsBusy(true);
              setBenchReport(await benchmarkCode({ code, referenceId: refAlgId, arrayType: benchArrayType }));
              setIsBusy(false);
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Chạy Benchmark (N=10→150)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
            <span>Đối thủ chuẩn:</span>
            <select
              value={refAlgId}
              onChange={(e) => setRefAlgId(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            >
              {refAlgs.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.complexity.average})
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-1">
            <span className="text-slate-500 font-semibold mr-1">Dữ liệu:</span>
            {(
              [
                ["random", "Ngẫu nhiên"],
                ["nearly", "Gần xếp"],
                ["reversed", "Đảo ngược"],
              ] as const
            ).map(([t, lbl]) => (
              <button
                key={t}
                type="button"
                onClick={() => setBenchArrayType(t)}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                  benchArrayType === t
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {benchReport?.error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-mono flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{benchReport.error}</span>
          </div>
        )}

        {benchReport && benchReport.points.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
            {/* SVG Growth Chart */}
            <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-emerald-400 font-bold">● Code của bạn</span>
                <span className="text-amber-400 font-bold">● {benchReport.referenceName}</span>
              </div>
              <svg viewBox="0 0 320 140" className="w-full h-36">
                <line x1="30" y1="115" x2="305" y2="115" stroke="#334155" strokeWidth="1" />
                <line x1="30" y1="15" x2="30" y2="115" stroke="#334155" strokeWidth="1" />
                {(() => {
                  const pts = benchReport.points;
                  const coordsUser = pts.map((p, idx) => {
                    const x = 40 + (idx / Math.max(pts.length - 1, 1)) * 250;
                    const y = 115 - ((p.userComparisons + p.userSwaps) / maxOps) * 90;
                    return `${x},${y}`;
                  });
                  const coordsRef = pts.map((p, idx) => {
                    const x = 40 + (idx / Math.max(pts.length - 1, 1)) * 250;
                    const y = 115 - ((p.refComparisons + p.refSwaps) / maxOps) * 90;
                    return `${x},${y}`;
                  });
                  return (
                    <>
                      <polyline
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="2.5"
                        strokeDasharray="4 3"
                        points={coordsRef.join(" ")}
                      />
                      <polyline fill="none" stroke="#10b981" strokeWidth="3" points={coordsUser.join(" ")} />
                      {pts.map((p, idx) => {
                        const x = 40 + (idx / Math.max(pts.length - 1, 1)) * 250;
                        const yU = 115 - ((p.userComparisons + p.userSwaps) / maxOps) * 90;
                        return (
                          <g key={p.size}>
                            <circle cx={x} cy={yU} r="4" fill="#10b981" />
                            <text x={x} y="130" textAnchor="middle" fontSize="9" fill="#94a3b8" fontFamily="monospace">
                              N={p.size}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* Data Table */}
            <div className="lg:col-span-7 overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                    <th className="py-1.5">Kích thước N</th>
                    <th className="py-1.5 text-emerald-500">Code bạn (Ops)</th>
                    <th className="py-1.5 text-amber-500">{benchReport.referenceName}</th>
                    <th className="py-1.5 text-right">Thời gian (ms)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {benchReport.points.map((pt) => (
                    <tr key={pt.size}>
                      <td className="py-2 font-bold">N = {pt.size}</td>
                      <td className="py-2 text-emerald-600 dark:text-emerald-400 font-bold">
                        {pt.userComparisons + pt.userSwaps} ({pt.userComparisons}cmp / {pt.userSwaps}swp)
                      </td>
                      <td className="py-2 text-amber-600 dark:text-amber-400 font-bold">
                        {pt.refComparisons + pt.refSwaps}
                      </td>
                      <td className="py-2 text-right text-slate-500">
                        {pt.userMs}ms vs {pt.refMs}ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== BUG HUNT OR SANDBOX QUEST MODE ====================
  const tasks = PLAYGROUND_CHALLENGES.filter((t) => t.kind === arenaMode);
  const activeTask = tasks.find((t) => t.id === activeTaskId) || tasks[0];
  const isSolved = solvedTaskIds.includes(activeTask.id);

  const handleRunChallenge = async () => {
    setIsBusy(true);
    const res = await checkPlaygroundChallenge(code, activeTask);
    setIsBusy(false);
    setCheckResult(res);
    if (res.allPassed) {
      onMarkTaskSolved(activeTask.id);
      confetti({
        disableForReducedMotion: true,
        particleCount: 75,
        spread: 65,
        origin: { y: 0.65 },
        colors: ["#10b981", "#f59e0b", "#38bdf8"],
      });
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
      {/* Task Selector Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 mr-1 flex items-center gap-1">
          {arenaMode === "bug-hunt" ? (
            <>
              <Bug className="w-4 h-4 text-rose-500" />
              <span>Chọn Bug:</span>
            </>
          ) : (
            <>
              <Flame className="w-4 h-4 text-amber-500" />
              <span>Nhiệm vụ:</span>
            </>
          )}
        </span>
        {tasks.map((t) => {
          const active = t.id === activeTask.id;
          const solved = solvedTaskIds.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setCheckResult(null);
                setShowHint(false);
                setShowSolution(false);
                onSelectTask(t);
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1 cursor-pointer ${
                active
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs"
                  : solved
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {solved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
              <span>{t.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Task Header + Action */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {activeTask.title}
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30">
              {activeTask.difficulty}
            </span>
            {isSolved && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 flex items-center gap-1">
                <Trophy className="w-3 h-3" /> Đã Pass
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {activeTask.summary}
          </p>
          <p className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
            Manh mối: {activeTask.bugClue}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowHint((p) => !p)}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Gợi ý</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSolution((p) => !p)}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
          >
            {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>Đáp án</span>
          </button>

          <button
            type="button"
            onClick={handleRunChallenge}
            disabled={isBusy}
            className="px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-500 hover:bg-emerald-600 text-slate-950 flex items-center gap-1.5 shadow-md shadow-emerald-500/25 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Kiểm tra Test Cases ({activeTask.testCases.length})</span>
          </button>
        </div>
      </div>

      {showHint && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-200">
          💡 {activeTask.hint}
        </div>
      )}

      {showSolution && (
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-bold text-amber-400">Mã nguồn chuẩn sau khi sửa:</span>
            <button
              type="button"
              onClick={() => onLoadCodeIntoEditor(activeTask.solutionCode)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold cursor-pointer"
            >
              Nạp vào Editor
            </button>
          </div>
          <pre className="text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
            {activeTask.solutionCode}
          </pre>
        </div>
      )}

      {/* Test Case Judge Output */}
      {checkResult && (
        <div className="space-y-2 pt-1">
          {checkResult.compileError ? (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500 font-mono">
              Lỗi biên dịch: {checkResult.compileError}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {checkResult.results.map((r, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    r.passed
                      ? "bg-emerald-500/10 border-emerald-500/30"
                      : "bg-rose-500/10 border-rose-500/30"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1 truncate">
                      {r.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      )}
                      <span className="truncate">{r.name}</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">{r.durationMs}ms</span>
                  </div>
                  {!r.passed && (
                    <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5 break-all">
                      <p>Kỳ vọng: {r.expectedDisplay}</p>
                      <p className="text-rose-500">Thực tế: {r.error || r.actualDisplay}</p>
                    </div>
                  )}
                  {r.passed && r.maxSwaps !== undefined && (
                    <p className="font-mono text-[10px] text-emerald-500">
                      Hoán đổi dùng: {r.swapsUsed}/{r.maxSwaps}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
