"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Copy, Code2, Sparkles, HelpCircle, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { PlaygroundMode } from "@/lib/playground/types";

interface PlaygroundCodeEditorProps {
  code: string;
  onChange: (nextCode: string) => void;
  onRun: () => void;
  onResetDefault?: () => void;
  mode: PlaygroundMode;
  activeLine?: number;
  errorLine?: number;
  isDirty?: boolean;
}

type TokenKind = "comment" | "string" | "keyword" | "sdk" | "number" | "plain";

interface CodeToken {
  text: string;
  kind: TokenKind;
}

const JS_KEYWORDS = new Set([
  "function",
  "const",
  "let",
  "var",
  "for",
  "while",
  "do",
  "if",
  "else",
  "return",
  "break",
  "continue",
  "of",
  "in",
  "new",
  "true",
  "false",
  "null",
  "undefined",
  "typeof",
  "Math",
  "Array",
  "Set",
  "Map",
  "Object",
  "Number",
  "String",
]);

const SDK_WORDS = new Set(["viz", "step", "console", "array", "grid", "graph", "tree", "heap", "linear", "watch", "swap", "log"]);

function tokenizeLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;
  const n = line.length;

  while (i < n) {
    const ch = line[i];

    // Single-line comment
    if (ch === "/" && line[i + 1] === "/") {
      tokens.push({ text: line.slice(i), kind: "comment" });
      break;
    }

    // String literal / template
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      let end = i + 1;
      while (end < n) {
        if (line[end] === "\\") {
          end += 2;
          continue;
        }
        if (line[end] === quote) {
          end++;
          break;
        }
        end++;
      }
      tokens.push({ text: line.slice(i, end), kind: "string" });
      i = end;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[a-zA-Z0-9_$]/.test(line[i - 1]))) {
      let end = i + 1;
      while (end < n && /[0-9.]/.test(line[end])) end++;
      tokens.push({ text: line.slice(i, end), kind: "number" });
      i = end;
      continue;
    }

    // Identifiers & keywords
    if (/[a-zA-Z_$]/.test(ch)) {
      let end = i + 1;
      while (end < n && /[a-zA-Z0-9_$]/.test(line[end])) end++;
      const word = line.slice(i, end);
      const kind: TokenKind = JS_KEYWORDS.has(word)
        ? "keyword"
        : SDK_WORDS.has(word)
        ? "sdk"
        : "plain";
      tokens.push({ text: word, kind });
      i = end;
      continue;
    }

    // Plain characters
    let end = i + 1;
    while (
      end < n &&
      !/[a-zA-Z0-9_$"'`/]/.test(line[end])
    ) {
      end++;
    }
    tokens.push({ text: line.slice(i, end), kind: "plain" });
    i = end;
  }

  return tokens;
}

const TOKEN_CLASSES: Record<TokenKind, string> = {
  comment: "text-muted italic",
  string: "text-amber-300",
  keyword: "text-pink-400 font-semibold",
  sdk: "text-good font-semibold",
  number: "text-sky-400",
  plain: "text-slate-200",
};

const QUICK_SNIPPETS: Record<PlaygroundMode, { label: string; snippet: string }[]> = {
  array: [
    { label: "+ viz.array()", snippet: `viz.array(arr, { highlights: [i, j], pointers: { i, j }, vars: { i, j }, description: "So sánh" });\n` },
    { label: "+ viz.swap()", snippet: `viz.swap(arr, i, j, "Hoán đổi");\n` },
    { label: "+ viz.watch()", snippet: `viz.watch({ i, j });\n` },
  ],
  grid: [
    { label: "+ viz.grid()", snippet: `viz.grid(grid, { current: [r, c], visited, frontier, vars: { r, c }, description: "Thăm ô" });\n` },
    { label: "+ viz.watch()", snippet: `viz.watch({ r, c });\n` },
  ],
  graph: [
    { label: "+ viz.graph()", snippet: `viz.graph(graph, { current: u, visited, queue, activeEdge: [u, v], description: "Duyệt cạnh" });\n` },
  ],
  tree: [
    { label: "+ viz.tree()", snippet: `viz.tree(root, { active: [curr.value], visited: path, description: "Kiểm tra node" });\n` },
    { label: "+ viz.heap()", snippet: `viz.heap(heap, { swapIndices: [i, parent], description: "Sift-Up" });\n` },
  ],
  linear: [
    { label: "+ Stack", snippet: `viz.linear({ kind: "stack", stack, action: "PUSH", vars: { size: stack.length } });\n` },
    { label: "+ LinkedList", snippet: `viz.linear({ kind: "linked-list", list: nodes, pointers: { prev, curr }, action: "Step" });\n` },
  ],
};

export function PlaygroundCodeEditor({
  code,
  onChange,
  onRun,
  onResetDefault,
  mode,
  activeLine,
  errorLine,
  isDirty,
}: PlaygroundCodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const [copied, setCopied] = useState(false);
  const [showApiHelp, setShowApiHelp] = useState(false);

  const lines = useMemo(() => code.split("\n"), [code]);
  const tokenizedLines = useMemo(() => lines.map((line) => tokenizeLine(line)), [lines]);

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (overlayRef.current) {
      overlayRef.current.scrollTop = ta.scrollTop;
      overlayRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const insertAtCursor = (textToInsert: string) => {
    const ta = textareaRef.current;
    if (!ta) {
      onChange(code + textToInsert);
      return;
    }
    const start = ta.selectionStart ?? code.length;
    const end = ta.selectionEnd ?? code.length;
    const updated = code.slice(0, start) + textToInsert + code.slice(end);
    onChange(updated);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + textToInsert.length;
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      onRun();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      insertAtCursor("  ");
      return;
    }

    // Auto-close brackets gently
    const pairs: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
    if (pairs[e.key]) {
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      if (start !== end) {
        e.preventDefault();
        const selected = code.slice(start, end);
        const updated = code.slice(0, start) + e.key + selected + pairs[e.key] + code.slice(end);
        onChange(updated);
        requestAnimationFrame(() => {
          ta.selectionStart = start + 1;
          ta.selectionEnd = end + 1;
        });
      }
    }
  };

  const snippets = QUICK_SNIPPETS[mode] || QUICK_SNIPPETS.array;

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-800 bg-[#0d1117] shadow-xl flex flex-col on-dark">
      {/* Editor Top Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-900/95 border-b border-slate-800 text-xs on-dark">
        <div className="flex items-center gap-2 min-w-0">
          <div className="hidden sm:flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <Code2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="font-mono font-bold text-slate-200 truncate">algorithm.js</span>
          {isDirty && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-semibold animate-pulse">
              Chưa chạy
            </span>
          )}
          {activeLine !== undefined && !isDirty && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
              Dòng {activeLine}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowApiHelp((prev) => !prev)}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors flex items-center gap-1 cursor-pointer ${
              showApiHelp
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                : "bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800"
            }`}
          >
            <HelpCircle className="w-3 h-3" />
            <span>API &amp; Snippet</span>
            {showApiHelp ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {onResetDefault && (
            <button
              type="button"
              onClick={onResetDefault}
              className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-slate-800/80 text-muted hover:text-white border border-slate-700 flex items-center gap-1 cursor-pointer"
              title="Khôi phục code gốc của mẫu"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">Khôi phục</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700 flex items-center gap-1 cursor-pointer"
            title="Sao chép mã nguồn"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span className="hidden sm:inline">{copied ? "Đã chép" : "Chép"}</span>
          </button>
        </div>
      </div>

      {/* Collapsible SDK Cheat Card + 1-Click Snippets */}
      {showApiHelp && (
        <div className="px-3.5 py-2.5 bg-slate-900/80 border-b border-slate-800 space-y-2 text-[11px] text-slate-300 on-dark">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-good font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Chèn nhanh vào con trỏ:
            </span>
            {snippets.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => insertAtCursor(item.snippet)}
                className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-emerald-500/20 text-emerald-300 border border-slate-700 hover:border-emerald-500/40 font-mono transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => insertAtCursor(`console.log("Debug:", );\n`)}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-sky-500/20 text-sky-300 border border-slate-700 font-mono transition-colors cursor-pointer"
            >
              + console.log()
            </button>
          </div>
          <p className="text-muted leading-relaxed font-mono text-[10px]">
            Cú pháp: <span className="text-emerald-300">function run(input, viz, ctx)</span> • Truyền{" "}
            <span className="text-amber-300">vars: &#123; i, j &#125;</span> để xem biến đổi theo từng bước,{" "}
            <span className="text-sky-300">pointers: &#123; L, R &#125;</span> để gắn nhãn con trỏ. Vẫn hỗ trợ{" "}
            <span className="text-pink-300">sort(arr, step)</span> cũ!
          </p>
        </div>
      )}

      {/* Main Editor Body: Gutter + Synchronized Overlay + Transparent Textarea */}
      <div className="relative flex h-[340px] sm:h-[390px] bg-[#0d1117] on-dark">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-11 shrink-0 py-3.5 bg-[#090d14] border-r border-slate-800/80 overflow-hidden select-none text-right font-mono text-[13px] leading-[22px] on-dark"
        >
          {lines.map((_, idx) => {
            const lineNum = idx + 1;
            const isActive = activeLine === lineNum;
            const isErr = errorLine === lineNum;
            return (
              <div
                key={lineNum}
                className={`px-2 h-[22px] flex items-center justify-end gap-1 transition-colors ${
                  isErr
                    ? "bg-rose-500/25 text-bad font-bold"
                    : isActive
                    ? "bg-amber-400/20 text-amber-300 font-bold"
                    : "text-muted"
                }`}
              >
                {isActive && <span className="text-[9px] text-warn leading-none">▶</span>}
                <span>{lineNum}</span>
              </div>
            );
          })}
        </div>

        {/* Code Overlay + Input Area */}
        <div className="relative flex-1 min-w-0 overflow-hidden">
          {/* Syntax Highlighted Visual Layer */}
          <div
            ref={overlayRef}
            aria-hidden="true"
            className="absolute inset-0 py-3.5 px-3 overflow-hidden pointer-events-none font-mono text-[13px] leading-[22px] whitespace-pre"
            style={{ tabSize: 2 }}
          >
            {tokenizedLines.map((tokens, idx) => {
              const lineNum = idx + 1;
              const isActive = activeLine === lineNum;
              const isErr = errorLine === lineNum;
              return (
                <div
                  key={lineNum}
                  className={`min-h-[22px] -mx-3 px-3 transition-colors ${
                    isErr
                      ? "bg-rose-500/15 border-l-2 border-rose-500"
                      : isActive
                      ? "bg-amber-400/15 border-l-2 border-amber-400"
                      : "border-l-2 border-transparent"
                  }`}
                >
                  {tokens.length === 0
                    ? " "
                    : tokens.map((tok, tIdx) => (
                        <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                          {tok.text}
                        </span>
                      ))}
                </div>
              );
            })}
          </div>

          {/* Transparent Interactive Textarea */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onChange(e.target.value)}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            wrap="off"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label="Trình soạn thảo mã nguồn JavaScript"
            placeholder="// Viết thuật toán JavaScript của bạn tại đây..."
            className="relative z-10 w-full h-full py-3.5 px-3 bg-transparent text-transparent caret-emerald-400 font-mono text-[13px] leading-[22px] resize-none focus:outline-none overflow-auto selection:bg-emerald-500/30 whitespace-pre"
            style={{ tabSize: 2 }}
          />
        </div>
      </div>

      {/* Bottom Quick-Keys & Mobile Coding Bar */}
      <div className="px-3 py-2 bg-slate-900/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] on-dark">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <span className="text-muted mr-1 hidden sm:inline">Phím nhanh:</span>
          {["  ", "{ }", "[ ]", "( )", "=>", ";", "viz."].map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => insertAtCursor(sym === "  " ? "  " : sym)}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono border border-slate-700/80 cursor-pointer shrink-0"
            >
              {sym === "  " ? "Tab" : sym}
            </button>
          ))}
        </div>

        <span className="text-muted font-mono hidden sm:inline">
          Ctrl+Enter để chạy • Tự động khóa vòng lặp vô hạn
        </span>
      </div>
    </div>
  );
}
