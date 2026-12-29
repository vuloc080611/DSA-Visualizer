"use client";

import { useEffect, useRef, useState } from "react";
import { graphRuleOf, graphToText, MAX_EDGES, MAX_NODES, parseGraphText } from "@/lib/graphInput";
import type { GraphData } from "@/lib/types";

interface GraphInputDialogProps {
  algorithmId: string;
  graph: GraphData;
  startNode?: string;
  onApply: (graph: GraphData, startNode?: string) => void;
  onClose: () => void;
}

const FIELD =
  "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500";

/** Mounted only while open, so it always starts from the graph on screen. */
export function GraphInputDialog({ algorithmId, graph, startNode, onApply, onClose }: GraphInputDialogProps) {
  const rule = graphRuleOf(algorithmId)!;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState(() => graphToText(graph));
  const [start, setStart] = useState(startNode ?? graph.nodes[0].id);
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const parsed = parseGraphText(text, algorithmId);
  const names = parsed.graph?.nodes.map((n) => n.id) ?? [];
  const activeStart = names.includes(start) ? start : names[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsed.graph) {
      setShowError(true);
      return;
    }
    onApply(parsed.graph, rule.hasStart ? activeStart : undefined);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="graph-input-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0 shadow-2xl backdrop:bg-slate-950/60"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <h3 id="graph-input-title" className="text-base font-bold text-slate-900 dark:text-white">
          Nhập đồ thị của bạn
        </h3>

        <div className="space-y-1.5">
          <label htmlFor="graph-edges" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
            Danh sách cạnh
          </label>
          <p id="graph-edges-help" className="text-xs text-slate-600 dark:text-slate-400">
            Mỗi dòng một cạnh {rule.directed ? "có hướng" : "vô hướng"}:{" "}
            <code className="font-mono">{rule.weighted ? "A B 4" : "A B"}</code>
            {rule.weighted ? " (hai đỉnh rồi trọng số)" : ""}. Tối đa {MAX_NODES} đỉnh, {MAX_EDGES} cạnh.
          </p>
          <textarea
            id="graph-edges"
            rows={8}
            spellCheck={false}
            autoCapitalize="off"
            value={text}
            aria-describedby="graph-edges-help graph-edges-error"
            aria-invalid={showError && Boolean(parsed.error)}
            onChange={(e) => {
              setText(e.target.value);
              setShowError(false);
            }}
            className={`${FIELD} resize-y`}
          />
          <p id="graph-edges-error" role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400 min-h-4">
            {showError ? parsed.error : ""}
          </p>
        </div>

        {rule.hasStart && (
          <div className="flex items-center gap-3">
            <label htmlFor="graph-start" className="text-sm font-semibold text-slate-700 dark:text-slate-300 shrink-0">
              Đỉnh bắt đầu
            </label>
            <select
              id="graph-start"
              value={activeStart ?? ""}
              disabled={names.length === 0}
              onChange={(e) => setStart(e.target.value)}
              className={FIELD}
            >
              {names.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-600 cursor-pointer"
          >
            Vẽ và chạy
          </button>
        </div>
      </form>
    </dialog>
  );
}
