"use client";

import { useState } from "react";
import { Bookmark, Trash2, FolderOpen, X, Save } from "lucide-react";
import { PlaygroundMode, SavedPlaygroundSnippet } from "@/lib/playground/types";

interface PlaygroundLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  snippets: SavedPlaygroundSnippet[];
  currentMode: PlaygroundMode;
  onSaveCurrent: (title: string) => void;
  onLoadSnippet: (snippet: SavedPlaygroundSnippet) => void;
  onDeleteSnippet: (id: string) => void;
}

export function PlaygroundLibraryModal({
  isOpen,
  onClose,
  snippets,
  currentMode,
  onSaveCurrent,
  onLoadSnippet,
  onDeleteSnippet,
}: PlaygroundLibraryModalProps) {
  const [title, setTitle] = useState("");

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveCurrent(title || `Thuật toán ${currentMode.toUpperCase()}`);
    setTitle("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-emerald-500" />
            <span>Thư viện Code Cá nhân (LocalStorage)</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Save Current Script */}
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            placeholder="Đặt tên đoạn code đang mở..."
            className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="button"
            onClick={handleSave}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-slate-950 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu code này</span>
          </button>
        </div>

        {/* Saved Snippets List */}
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {snippets.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              Chưa có đoạn code nào được lưu. Đặt tên phía trên để lưu bản nháp riêng của bạn!
            </div>
          ) : (
            snippets.map((snip) => (
              <div
                key={snip.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                      {snip.title}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono uppercase">
                      {snip.mode}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{snip.updatedAt}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadSnippet(snip);
                      onClose();
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <FolderOpen className="w-3 h-3" />
                    <span>Mở</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSnippet(snip.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    title="Xóa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
