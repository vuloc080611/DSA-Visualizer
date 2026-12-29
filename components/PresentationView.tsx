"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Code2, Pause, Play, X } from "lucide-react";
import { SyncedCode } from "@/components/studio/SyncedCode";
import { VisualizerCanvas } from "@/components/VisualizerCanvas";
import type { Algorithm, Step } from "@/lib/types";

interface PresentationViewProps {
  algorithm: Algorithm;
  step: Step;
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  arraySize: number;
  onPrev: () => void;
  onNext: () => void;
  onPlayPause: () => void;
  onExit: () => void;
}

const BUTTON =
  "h-12 min-w-12 px-3 rounded-xl inline-flex items-center justify-center gap-2 text-base font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer";

/** The lesson without the site around it, sized to be read from the back of a classroom. */
export function PresentationView({
  algorithm,
  step,
  stepIndex,
  totalSteps,
  isPlaying,
  arraySize,
  onPrev,
  onNext,
  onPlayPause,
  onExit,
}: PresentationViewProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [showCode, setShowCode] = useState(true);

  // The site header and footer are hidden by CSS (globals.css) while this attribute is set.
  useEffect(() => {
    document.documentElement.dataset.presenting = "";
    window.scrollTo(0, 0);
    rootRef.current?.focus();
    return () => {
      delete document.documentElement.dataset.presenting;
    };
  }, []);

  // Fullscreen is a bonus: iOS Safari and some embeds refuse it, and the view works without.
  // The browser takes Esc for itself in fullscreen, so leaving fullscreen is what ends the presentation.
  useEffect(() => {
    const root = document.documentElement;
    let active = true;
    root
      .requestFullscreen?.()
      .then(() => {
        if (!active) document.exitFullscreen().catch(() => {});
      })
      .catch(() => {});
    const handleChange = () => {
      if (!document.fullscreenElement) onExit();
    };
    document.addEventListener("fullscreenchange", handleChange);
    return () => {
      active = false;
      document.removeEventListener("fullscreenchange", handleChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [onExit]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Escape") onExit();
      else if (e.key.toLowerCase() === "c") setShowCode((prev) => !prev);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onExit]);

  return (
    <section
      ref={rootRef}
      tabIndex={-1}
      aria-label={`Trình chiếu ${algorithm.name}`}
      className="min-h-dvh flex flex-col gap-4 p-4 lg:p-6 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none"
    >
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl lg:text-4xl font-extrabold tracking-tight truncate">{algorithm.name}</h1>
        <button type="button" onClick={onExit} className={BUTTON}>
          <X className="w-5 h-5" />
          <span className="hidden sm:inline">Thoát</span>
        </button>
      </header>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-4">
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <div className="presentation-canvas">
            <VisualizerCanvas currentStep={step} category={algorithm.category} arraySize={arraySize} />
          </div>
        </div>
        {showCode && (
          <SyncedCode
            algorithm={algorithm}
            step={step}
            large
            className="h-64 lg:h-auto lg:w-[38%] lg:max-h-[calc(100dvh-16rem)] rounded-2xl overflow-hidden"
          />
        )}
      </div>

      <p aria-live="polite" className="min-h-[3.75rem] lg:min-h-20 text-xl lg:text-3xl leading-snug font-medium text-balance">
        {step.description}
      </p>

      <footer className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={onPrev} disabled={stepIndex === 0} aria-label="Bước trước" className={BUTTON}>
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button type="button" onClick={onPlayPause} className={`${BUTTON} w-36`}>
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
          {isPlaying ? "Tạm dừng" : "Tự chạy"}
        </button>
        <button type="button" onClick={onNext} disabled={stepIndex >= totalSteps - 1} aria-label="Bước sau" className={BUTTON}>
          <ChevronRight className="w-6 h-6" />
        </button>
        <span className="px-2 text-lg font-mono tabular-nums">
          {stepIndex + 1}/{totalSteps}
        </span>
        <button type="button" onClick={() => setShowCode((prev) => !prev)} aria-pressed={showCode} className={BUTTON}>
          <Code2 className="w-5 h-5" />
          {showCode ? "Ẩn code" : "Hiện code"}
        </button>
        <span className="ml-auto hidden lg:inline text-sm text-slate-600 dark:text-slate-400">
          ← → chuyển bước · Space tự chạy · C ẩn/hiện code · Esc thoát
        </span>
      </footer>
    </section>
  );
}
