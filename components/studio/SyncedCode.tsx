"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useCodeLanguage } from "@/hooks/useCodeLanguage";
import type { Algorithm, CodeLanguage, Step } from "@/lib/types";
import { cn } from "@/lib/utils";

const LABELS: Record<CodeLanguage, string> = {
  java: "Java",
  cpp: "C++",
  python: "Python",
  typescript: "TypeScript",
};

interface SyncedCodeProps {
  algorithm: Algorithm;
  step: Step;
  large?: boolean;
  className?: string;
}

/** Source code with the line the current step is executing highlighted and kept in view. */
export function SyncedCode({ algorithm, step, large = false, className }: SyncedCodeProps) {
  const [language, setLanguage] = useCodeLanguage();
  const [copied, setCopied] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);

  const code = algorithm.code[language];
  const activeLine = step.codeLine === undefined ? undefined : algorithm.stepLines[language][step.codeLine];

  // Scrolls only the code box; scrollIntoView would drag the whole page along.
  useEffect(() => {
    const box = scrollerRef.current;
    const line = activeRef.current;
    if (!box || !line) return;
    const top = line.offsetTop;
    if (top < box.scrollTop || top + line.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTop = top - box.clientHeight / 2;
    }
  }, [activeLine, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={cn("flex flex-col min-h-0 bg-slate-950", className)}>
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 border-b border-slate-800">
        <div role="group" aria-label="Ngôn ngữ code" className="flex">
          {(Object.keys(LABELS) as CodeLanguage[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={language === id}
              onClick={() => setLanguage(id)}
              className={cn(
                "px-2 py-1 rounded-md font-semibold transition-colors cursor-pointer",
                large ? "text-sm" : "text-[11px]",
                language === id ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
              )}
            >
              {LABELS[id]}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Đã chép code" : "Chép code"}
          title={copied ? "Đã chép" : "Chép code"}
          className="p-1.5 rounded-md text-slate-400 hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div
        ref={scrollerRef}
        tabIndex={0}
        role="region"
        aria-label={`Code ${LABELS[language]} của ${algorithm.name}`}
        className={cn(
          "relative flex-1 min-h-0 overflow-auto py-2 font-mono leading-relaxed text-slate-300",
          large ? "text-sm lg:text-base" : "text-[11px]"
        )}
      >
        <div className="w-max min-w-full">
          {code.split("\n").map((line, i) => {
            const isActive = i + 1 === activeLine;
            return (
              <div
                key={i}
                ref={isActive ? activeRef : undefined}
                data-active-line={isActive || undefined}
                className={cn(
                  "flex pr-4 border-l-2",
                  isActive ? "bg-[#e06c53]/30 border-[#e06c53] text-white" : "border-transparent"
                )}
              >
                <span aria-hidden="true" className="w-8 shrink-0 pr-3 text-right text-slate-500 select-none">
                  {i + 1}
                </span>
                <span className="whitespace-pre">{line || " "}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
