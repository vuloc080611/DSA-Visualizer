"use client";

import { useRef, useState } from "react";
import { UploadCloud, Shuffle, TrendingDown, Target, Eraser, Grid3X3, Network, Trees, Layers, AlertCircle, CheckCircle2 } from "lucide-react";
import { PlaygroundGraphData, PlaygroundInputConfig, PlaygroundMode } from "@/lib/playground/types";
import { DEFAULT_PLAYGROUND_INPUT } from "@/lib/playground/presets";

interface PlaygroundInputStudioProps {
  mode: PlaygroundMode;
  input: PlaygroundInputConfig;
  onChangeInput: (next: PlaygroundInputConfig) => void;
  onApplyAndRun: (nextInput: PlaygroundInputConfig) => void;
}

export function PlaygroundInputStudio({
  mode,
  input,
  onChangeInput,
  onApplyAndRun,
}: PlaygroundInputStudioProps) {
  const [arrayText, setArrayText] = useState(input.array.join(", "));
  const [targetText, setTargetText] = useState(input.target !== undefined ? String(input.target) : "");
  const [treeText, setTreeText] = useState(input.treeValues.join(", "));
  const [linearText, setLinearText] = useState(input.linearItems.join(" "));
  const [edgeText, setEdgeText] = useState(
    input.graph.edges.map((e) => `${e.from}-${e.to}${e.weight !== undefined ? `:${e.weight}` : ""}`).join(", ")
  );

  const [notice, setNotice] = useState<{ type: "error" | "ok"; text: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync draft text inputs only when external input length/mode shifts significantly via helper triggers
  const showToast = (type: "error" | "ok", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3500);
  };

  // ==================== ARRAY MODE HANDLERS ====================
  const applyArrayAndTarget = () => {
    const parsed = arrayText
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number);

    if (parsed.some(Number.isNaN)) {
      showToast("error", "Chỉ nhập các số hợp lệ cách nhau bởi dấu phẩy hoặc khoảng trắng!");
      return;
    }
    if (parsed.length < 2 || parsed.length > 40) {
      showToast("error", "Độ dài mảng nên từ 2 đến 40 phần tử để quan sát mượt.");
      return;
    }

    const parsedTarget = targetText.trim() !== "" && !Number.isNaN(Number(targetText))
      ? Number(targetText)
      : undefined;

    const next = { ...input, array: parsed, target: parsedTarget };
    onChangeInput(next);
    onApplyAndRun(next);
    showToast("ok", `Đã cập nhật ${parsed.length} phần tử!`);
  };

  const applyPresetArray = (arr: number[], nextTarget?: number) => {
    setArrayText(arr.join(", "));
    if (nextTarget !== undefined) setTargetText(String(nextTarget));
    const next = { ...input, array: arr, target: nextTarget ?? input.target };
    onChangeInput(next);
    onApplyAndRun(next);
  };

  const parseFileContent = (content: string) => {
    try {
      let nums: number[] = [];
      if (content.trim().startsWith("[")) {
        nums = JSON.parse(content);
      } else {
        nums = content
          .split(/[\r\n,;\t\s]+/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map(Number);
      }
      const valid = nums.filter((n) => typeof n === "number" && !Number.isNaN(n)).slice(0, 30);
      if (valid.length < 2) {
        showToast("error", "Không tìm thấy đủ dữ liệu số hợp lệ (tối thiểu 2 số).");
        return;
      }
      applyPresetArray(valid);
      showToast("ok", `Đã nạp ${valid.length} số từ tệp!`);
    } catch (err: unknown) {
      showToast("error", `Không thể đọc file: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  // ==================== GRAPH MODE HANDLERS ====================
  const applyCustomEdges = () => {
    const tokens = edgeText.split(/[,;\n]+/).map((t) => t.trim()).filter(Boolean);
    const edges: PlaygroundGraphData["edges"] = [];
    const nodeIds = new Set<string>();

    for (const tok of tokens) {
      const m = tok.match(/^([a-zA-Z0-9]+)\s*[-–>]\s*([a-zA-Z0-9]+)(?::(-?\d+))?$/);
      if (!m) {
        showToast("error", `Cú pháp cạnh không hợp lệ: "${tok}". Định dạng đúng: A-B hoặc A-B:5`);
        return;
      }
      nodeIds.add(m[1]);
      nodeIds.add(m[2]);
      edges.push({
        from: m[1],
        to: m[2],
        weight: m[3] !== undefined ? Number(m[3]) : undefined,
      });
    }

    if (nodeIds.size < 2 || nodeIds.size > 10) {
      showToast("error", "Số đỉnh đồ thị nên từ 2 đến 10 đỉnh.");
      return;
    }

    const ids = Array.from(nodeIds);
    const cx = 300;
    const cy = 160;
    const rx = 200;
    const ry = 110;
    const nodes = ids.map((id, i) => {
      const angle = (2 * Math.PI * i) / ids.length - Math.PI / 2;
      return {
        id,
        label: id,
        x: Math.round(cx + rx * Math.cos(angle)),
        y: Math.round(cy + ry * Math.sin(angle)),
      };
    });

    const nextGraph: PlaygroundGraphData = {
      ...input.graph,
      nodes,
      edges,
      startNode: ids.includes(input.graph.startNode || "") ? input.graph.startNode : ids[0],
    };
    const next = { ...input, graph: nextGraph };
    onChangeInput(next);
    onApplyAndRun(next);
    showToast("ok", `Đã dựng đồ thị ${nodes.length} đỉnh, ${edges.length} cạnh!`);
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
      {notice && (
        <div
          className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 ${
            notice.type === "error"
              ? "bg-rose-500/10 border border-rose-500/30 text-rose-500"
              : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-500"
          }`}
        >
          {notice.type === "error" ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {mode === "array" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Dữ liệu mảng ({input.array.length} phần tử):
            </span>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() =>
                  applyPresetArray(
                    Array.from({ length: 10 }, () => Math.floor(Math.random() * 85) + 10)
                  )
                }
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold cursor-pointer flex items-center gap-1"
              >
                <Shuffle className="w-3 h-3 text-emerald-500" /> Ngẫu nhiên
              </button>
              <button
                type="button"
                onClick={() => applyPresetArray([95, 84, 73, 62, 51, 40, 31, 20, 15, 8])}
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold cursor-pointer flex items-center gap-1"
              >
                <TrendingDown className="w-3 h-3 text-rose-500" /> Nghịch đảo
              </button>
              <button
                type="button"
                onClick={() => applyPresetArray([-3, 7, -4, 5, 2, -8, 6, 4, -2, 3])}
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold cursor-pointer"
              >
                Có số âm
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-semibold cursor-pointer flex items-center gap-1"
              >
                <UploadCloud className="w-3.5 h-3.5" /> Nạp file
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.json,.txt"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = (ev) => ev.target?.result && parseFileContent(String(ev.target.result));
                  r.readAsText(f);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={arrayText}
              onChange={(e) => setArrayText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyArrayAndTarget()}
              placeholder="Ví dụ: 48, 15, 86, -12, 67..."
              className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs">
                <Target className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                <input
                  type="text"
                  value={targetText}
                  onChange={(e) => setTargetText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && applyArrayAndTarget()}
                  placeholder="Target"
                  className="w-14 bg-transparent font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={applyArrayAndTarget}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                Áp dụng
              </button>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (!f) return;
              const r = new FileReader();
              r.onload = (ev) => ev.target?.result && parseFileContent(String(ev.target.result));
              r.readAsText(f);
            }}
            className={`border border-dashed rounded-xl py-2 px-3 text-center text-[11px] transition-colors ${
              isDragging
                ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-500"
                : "border-slate-200 dark:border-slate-800 text-slate-400"
            }`}
          >
            Kéo thả file CSV, JSON hoặc TXT vào đây để nạp mảng bài tập
          </div>
        </>
      )}

      {mode === "grid" && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Grid3X3 className="w-4 h-4 text-emerald-500" />
              Lưới {input.gridRows}×{input.gridCols} ({input.gridWalls.length} tường)
            </span>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  const randomWalls: [number, number][] = [];
                  for (let r = 0; r < input.gridRows; r++) {
                    for (let c = 0; c < input.gridCols; c++) {
                      const isSE =
                        (r === input.gridStart[0] && c === input.gridStart[1]) ||
                        (r === input.gridEnd[0] && c === input.gridEnd[1]);
                      if (!isSE && Math.random() < 0.28) randomWalls.push([r, c]);
                    }
                  }
                  const next = { ...input, gridWalls: randomWalls };
                  onChangeInput(next);
                  onApplyAndRun(next);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer flex items-center gap-1"
              >
                <Shuffle className="w-3 h-3 text-emerald-500" /> Tường ngẫu nhiên
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = { ...input, gridWalls: [] };
                  onChangeInput(next);
                  onApplyAndRun(next);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer flex items-center gap-1"
              >
                <Eraser className="w-3 h-3 text-rose-500" /> Xóa sạch tường
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = { ...input, gridWalls: [...DEFAULT_PLAYGROUND_INPUT.gridWalls] };
                  onChangeInput(next);
                  onApplyAndRun(next);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer"
              >
                Tường mẫu
              </button>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Mẹo: Bấm trực tiếp vào từng ô lưới bên phải để dựng chướng ngại vật rồi chạy BFS/DP lại!
          </p>
        </div>
      )}

      {mode === "graph" && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Network className="w-4 h-4 text-emerald-500" />
              Đồ thị ({input.graph.nodes.length} đỉnh, {input.graph.edges.length} cạnh)
            </span>
            <div className="flex items-center gap-2 text-[11px]">
              <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(input.graph.directed)}
                  onChange={(e) => {
                    const next = { ...input, graph: { ...input.graph, directed: e.target.checked } };
                    onChangeInput(next);
                    onApplyAndRun(next);
                  }}
                  className="accent-emerald-500"
                />
                Có hướng
              </label>
              <select
                value={input.graph.startNode || input.graph.nodes[0]?.id || "A"}
                onChange={(e) => {
                  const next = { ...input, graph: { ...input.graph, startNode: e.target.value } };
                  onChangeInput(next);
                  onApplyAndRun(next);
                }}
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs"
              >
                {input.graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>Start: {n.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={edgeText}
              onChange={(e) => setEdgeText(e.target.value)}
              placeholder="Cạnh: A-B:4, A-C:2, B-D:5..."
              className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="button"
              onClick={applyCustomEdges}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900 cursor-pointer"
            >
              Dựng đồ thị
            </button>
          </div>
        </div>
      )}

      {mode === "tree" && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Trees className="w-4 h-4 text-emerald-500" />
              Giá trị dựng Cây / Heap:
            </span>
            <button
              type="button"
              onClick={() => {
                const vals = Array.from({ length: 7 }, () => Math.floor(Math.random() * 85) + 10);
                setTreeText(vals.join(", "));
                const next = { ...input, treeValues: vals, target: vals[Math.floor(Math.random() * vals.length)] };
                setTargetText(String(next.target));
                onChangeInput(next);
                onApplyAndRun(next);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer flex items-center gap-1"
            >
              <Shuffle className="w-3 h-3 text-emerald-500" /> Ngẫu nhiên
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={treeText}
              onChange={(e) => setTreeText(e.target.value)}
              placeholder="50, 30, 70, 20, 40..."
              className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200"
            />
            <input
              type="text"
              value={targetText}
              onChange={(e) => setTargetText(e.target.value)}
              placeholder="Target"
              className="w-20 px-2.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200"
            />
            <button
              type="button"
              onClick={() => {
                const vals = treeText.split(/[,;\s]+/).map(Number).filter((n) => !Number.isNaN(n)).slice(0, 15);
                if (vals.length < 1) {
                  showToast("error", "Cần ít nhất 1 số để dựng cây.");
                  return;
                }
                const t = targetText.trim() !== "" && !Number.isNaN(Number(targetText)) ? Number(targetText) : undefined;
                const next = { ...input, treeValues: vals, target: t };
                onChangeInput(next);
                onApplyAndRun(next);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900 cursor-pointer"
            >
              Áp dụng
            </button>
          </div>
        </div>
      )}

      {mode === "linear" && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-500" />
              Chuỗi phần tử (Stack / Linked List):
            </span>
            <div className="flex gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  const items = ["(", "[", "{", "}", "]", ")"];
                  setLinearText(items.join(" "));
                  const next = { ...input, linearItems: items };
                  onChangeInput(next);
                  onApplyAndRun(next);
                }}
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
              >
                Ngoặc hợp lệ
              </button>
              <button
                type="button"
                onClick={() => {
                  const items = ["10", "25", "40", "55", "70"];
                  setLinearText(items.join(" "));
                  const next = { ...input, linearItems: items };
                  onChangeInput(next);
                  onApplyAndRun(next);
                }}
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
              >
                List số
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={linearText}
              onChange={(e) => setLinearText(e.target.value)}
              placeholder="( [ { } ] ) hoặc 10 25 40 55"
              className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200"
            />
            <button
              type="button"
              onClick={() => {
                const items = linearText.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean).slice(0, 14);
                if (items.length === 0) {
                  showToast("error", "Cần ít nhất 1 phần tử.");
                  return;
                }
                const next = { ...input, linearItems: items };
                onChangeInput(next);
                onApplyAndRun(next);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900 cursor-pointer"
            >
              Áp dụng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
