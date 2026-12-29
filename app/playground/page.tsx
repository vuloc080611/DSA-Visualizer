"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Sparkles,
  Terminal,
  Bug,
  Flame,
  Gauge,
  Bookmark,
  Share2,
  Check,
  Code2,
  BarChart3,
  Grid3X3,
  Network,
  Trees,
  Layers,
  Zap,
} from "lucide-react";
import confetti from "canvas-confetti";
import { getPitchForValue, playTone } from "@/lib/utils";
import { shouldIgnoreShortcut } from "@/lib/keyboard";
import {
  ArenaMode,
  ArrayViewStyle,
  PlaygroundChallengeTask,
  PlaygroundExecutionResult,
  PlaygroundFrame,
  PlaygroundInputConfig,
  PlaygroundMode,
  SavedPlaygroundSnippet,
  SoundWaveform,
} from "@/lib/playground/types";
import {
  buildInputFromPreset,
  DEFAULT_PLAYGROUND_INPUT,
  getPresetById,
  getPresetForAlgorithmId,
  PLAYGROUND_CHALLENGES,
  PLAYGROUND_PRESETS,
} from "@/lib/playground/presets";
import { runPlayground } from "@/lib/playground/sandboxClient";
import {
  decodePlaygroundShareHash,
  deleteSnippetFromLibrary,
  encodePlaygroundShareHash,
  getSavedSnippets,
  loadPlaygroundDraft,
  savePlaygroundDraft,
  saveSnippetToLibrary,
} from "@/lib/playground/storage";
import { PlaygroundCodeEditor } from "@/components/playground/PlaygroundCodeEditor";
import { PlaygroundVisualStage } from "@/components/playground/PlaygroundVisualStage";
import { PlaygroundInputStudio } from "@/components/playground/PlaygroundInputStudio";
import { PlaygroundDebuggerPanel } from "@/components/playground/PlaygroundDebuggerPanel";
import { PlaygroundArenaDrawer } from "@/components/playground/PlaygroundArenaDrawer";
import { PlaygroundLibraryModal } from "@/components/playground/PlaygroundLibraryModal";

const MODE_TABS: { id: PlaygroundMode; label: string; icon: typeof BarChart3 }[] = [
  { id: "array", label: "Array & Trỏ", icon: BarChart3 },
  { id: "grid", label: "Lưới 2D / DP", icon: Grid3X3 },
  { id: "graph", label: "Đồ thị", icon: Network },
  { id: "tree", label: "Cây & Heap", icon: Trees },
  { id: "linear", label: "Stack / List", icon: Layers },
];

const SOLVED_KEY = "dsa_pg_solved_v1";

export default function PlaygroundPage() {
  const defaultPreset = PLAYGROUND_PRESETS[0];

  // Core studio state
  const [arenaMode, setArenaMode] = useState<ArenaMode>("sandbox");
  const [mode, setMode] = useState<PlaygroundMode>(defaultPreset.mode);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPreset.id);
  const [activeTaskId, setActiveTaskId] = useState<string>(PLAYGROUND_CHALLENGES[0].id);
  const [code, setCode] = useState<string>(defaultPreset.code);
  const [lastExecutedCode, setLastExecutedCode] = useState<string>(defaultPreset.code);
  const [inputConfig, setInputConfig] = useState<PlaygroundInputConfig>(() =>
    buildInputFromPreset(defaultPreset)
  );
  const [inputSyncKey, setInputSyncKey] = useState(0);

  // Playback & Display preferences
  const [execResult, setExecResult] = useState<PlaygroundExecutionResult>({
    success: true,
    frames: [],
    logs: [],
    compileError: null,
    durationMs: 0,
    stats: { stepsCount: 0, comparisons: 0, swaps: 0 },
  });
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(380);
  const [arrayView, setArrayView] = useState<ArrayViewStyle>("bars");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [waveform, setWaveform] = useState<SoundWaveform>("triangle");

  // Mobile split view tab
  const [mobilePane, setMobilePane] = useState<"editor" | "stage">("editor");

  // Library / Share / Solved badges
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [snippets, setSnippets] = useState<SavedPlaygroundSnippet[]>([]);
  const [solvedTaskIds, setSolvedTaskIds] = useState<string[]>([]);
  const [shareCopied, setShareCopied] = useState(false);

  // Code opened from someone else's link: never run or saved over the visitor's draft on its own.
  const [isSharedCode, setIsSharedCode] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const latestRunRef = useRef(0);

  const isDirty = code !== lastExecutedCode;
  const frames = execResult.frames;
  const currentFrame: PlaygroundFrame = frames[currentStepIndex] || {
    stepIndex: 0,
    mode,
    array: inputConfig.array,
    target: inputConfig.target,
    description: "Nhấn 'Chạy & Mô phỏng' (Ctrl+Enter) để xem hoạt ảnh.",
  };
  const prevFrame = currentStepIndex > 0 ? frames[currentStepIndex - 1] : undefined;

  const runSimulation = useCallback(
    (
      nextCode: string,
      nextMode: PlaygroundMode,
      nextInput: PlaygroundInputConfig,
      fnName?: string
    ) => {
      const runId = ++latestRunRef.current;
      setIsPlaying(false);
      setIsRunning(true);
      void runPlayground({ code: nextCode, mode: nextMode, input: nextInput, functionName: fnName }).then(
        (res) => {
          // A newer run has started since; its result is the one to show.
          if (runId !== latestRunRef.current) return;
          setIsRunning(false);
          setExecResult(res);
          setLastExecutedCode(nextCode);
          setCurrentStepIndex(0);
        }
      );
    },
    []
  );

  // One-time initialization: check ?alg= / ?preset= / #share= / saved draft
  const initializedRef = useRef(false);
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    setSnippets(getSavedSnippets());
    try {
      const savedSolved = JSON.parse(localStorage.getItem(SOLVED_KEY) || "[]");
      if (Array.isArray(savedSolved)) setSolvedTaskIds(savedSolved);
    } catch {
      // ignore
    }

    const params = new URLSearchParams(window.location.search);
    const algParam = params.get("alg");
    const presetParam = params.get("preset");
    const shared = decodePlaygroundShareHash(window.location.hash);

    if (shared) {
      const base = { ...DEFAULT_PLAYGROUND_INPUT };
      if (shared.array) base.array = shared.array;
      if (shared.target !== undefined) base.target = shared.target;
      setMode(shared.mode);
      setCode(shared.code);
      setInputConfig(base);
      setInputSyncKey((k) => k + 1);
      setIsSharedCode(true);
      return;
    }

    if (algParam || presetParam) {
      const preset = presetParam
        ? getPresetById(presetParam)
        : algParam
        ? getPresetForAlgorithmId(algParam)
        : undefined;
      if (preset) {
        const nextIn = buildInputFromPreset(preset);
        setMode(preset.mode);
        setSelectedPresetId(preset.id);
        setCode(preset.code);
        setArrayView(preset.defaultArrayView || "bars");
        setInputConfig(nextIn);
        setInputSyncKey((k) => k + 1);
        runSimulation(preset.code, preset.mode, nextIn);
        return;
      }
    }

    const draft = loadPlaygroundDraft();
    if (draft) {
      const mergedInput = { ...DEFAULT_PLAYGROUND_INPUT, ...draft.input };
      setMode(draft.mode);
      setSelectedPresetId(draft.presetId || "bubble-sort");
      setCode(draft.code);
      setInputConfig(mergedInput);
      setInputSyncKey((k) => k + 1);
      runSimulation(draft.code, draft.mode, mergedInput);
      return;
    }

    runSimulation(defaultPreset.code, defaultPreset.mode, buildInputFromPreset(defaultPreset));
  }, [defaultPreset, runSimulation]);

  // Debounced auto-save draft to localStorage (NO code execution on keystroke!)
  useEffect(() => {
    if (!initializedRef.current || arenaMode !== "sandbox" || isSharedCode) return;
    const t = setTimeout(() => {
      savePlaygroundDraft({
        mode,
        presetId: selectedPresetId,
        code,
        input: inputConfig,
      });
    }, 450);
    return () => clearTimeout(t);
  }, [arenaMode, isSharedCode, mode, selectedPresetId, code, inputConfig]);

  // Sound feedback synchronized cleanly to step changes
  useEffect(() => {
    if (!soundEnabled || !frames[currentStepIndex]) return;
    const step = frames[currentStepIndex];
    if (step.swapping && step.swapping.length > 0 && step.array) {
      const val = Math.abs(step.array[step.swapping[0]] ?? 50);
      playTone(getPitchForValue(val, 0, 100, 200, 820), waveform, 0.055, 0.045);
    } else if (step.highlights && step.highlights.length > 0 && step.array) {
      const val = Math.abs(step.array[step.highlights[0]] ?? 50);
      playTone(getPitchForValue(val, 0, 100, 260, 680), waveform, 0.035, 0.03);
    } else if (step.gridCurrent) {
      playTone(320 + step.gridCurrent[0] * 35 + step.gridCurrent[1] * 18, waveform, 0.035, 0.025);
    } else if (step.graphCurrent) {
      playTone(360 + (step.graphCurrent.charCodeAt(0) % 10) * 45, waveform, 0.04, 0.03);
    }
  }, [currentStepIndex, frames, soundEnabled, waveform]);

  // Playback interval timer
  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIndex >= frames.length - 1) {
      setIsPlaying(false);
      confetti({
        disableForReducedMotion: true,
        particleCount: 50,
        spread: 55,
        origin: { y: 0.65 },
        colors: ["#10b981", "#38bdf8", "#f59e0b"],
      });
      return;
    }
    const timer = setTimeout(() => {
      setCurrentStepIndex((prev) => prev + 1);
    }, speed);
    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIndex, frames.length, speed]);

  // Keyboard shortcuts outside text inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runSimulation(code, mode, inputConfig);
        return;
      }

      if (shouldIgnoreShortcut(e)) return;

      if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIndex((p) => Math.min(frames.length - 1, p + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentStepIndex((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [code, mode, inputConfig, frames.length, runSimulation]);

  // Handlers
  const leaveSharedCode = () => {
    if (!isSharedCode) return;
    setIsSharedCode(false);
    window.history.replaceState(null, "", window.location.pathname);
  };

  const handleReturnToDraft = () => {
    leaveSharedCode();
    const draft = loadPlaygroundDraft();
    if (!draft) {
      handleSelectPreset(defaultPreset.id);
      return;
    }
    const draftInput = { ...DEFAULT_PLAYGROUND_INPUT, ...draft.input };
    setArenaMode("sandbox");
    setMode(draft.mode);
    setSelectedPresetId(draft.presetId || defaultPreset.id);
    setCode(draft.code);
    setInputConfig(draftInput);
    setInputSyncKey((k) => k + 1);
    runSimulation(draft.code, draft.mode, draftInput);
  };

  const handleSelectMode = (nextMode: PlaygroundMode) => {
    leaveSharedCode();
    setArenaMode("sandbox");
    const firstPreset = PLAYGROUND_PRESETS.find((p) => p.mode === nextMode);
    if (firstPreset) {
      const nextIn = buildInputFromPreset(firstPreset);
      setMode(nextMode);
      setSelectedPresetId(firstPreset.id);
      setCode(firstPreset.code);
      setArrayView(firstPreset.defaultArrayView || "bars");
      setInputConfig(nextIn);
      setInputSyncKey((k) => k + 1);
      runSimulation(firstPreset.code, nextMode, nextIn);
    } else {
      setMode(nextMode);
    }
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = getPresetById(presetId);
    if (!preset) return;
    leaveSharedCode();
    const nextIn = buildInputFromPreset(preset);
    setArenaMode("sandbox");
    setMode(preset.mode);
    setSelectedPresetId(preset.id);
    setCode(preset.code);
    setArrayView(preset.defaultArrayView || "bars");
    setInputConfig(nextIn);
    setInputSyncKey((k) => k + 1);
    runSimulation(preset.code, preset.mode, nextIn);
  };

  const handleSwitchArena = (nextArena: ArenaMode) => {
    if (nextArena === "bug-hunt" || nextArena === "quest") leaveSharedCode();
    setArenaMode(nextArena);
    if (nextArena === "bug-hunt" || nextArena === "quest") {
      const firstTask = PLAYGROUND_CHALLENGES.find((t) => t.kind === nextArena);
      if (firstTask) {
        const nextIn = buildInputFromPreset(firstTask);
        setActiveTaskId(firstTask.id);
        setMode(firstTask.mode);
        setCode(firstTask.starterCode);
        setArrayView(firstTask.mode === "array" ? "boxes" : "bars");
        setInputConfig(nextIn);
        setInputSyncKey((k) => k + 1);
        runSimulation(firstTask.starterCode, firstTask.mode, nextIn, firstTask.functionName);
      }
    } else if (nextArena === "benchmark" && mode !== "array") {
      handleSelectMode("array");
    }
  };

  const handleSelectChallengeTask = (task: PlaygroundChallengeTask) => {
    const nextIn = buildInputFromPreset(task);
    setActiveTaskId(task.id);
    setMode(task.mode);
    setCode(task.starterCode);
    setArrayView(task.mode === "array" ? "boxes" : "bars");
    setInputConfig(nextIn);
    setInputSyncKey((k) => k + 1);
    runSimulation(task.starterCode, task.mode, nextIn, task.functionName);
  };

  const handleToggleGridWall = (row: number, col: number) => {
    const exists = inputConfig.gridWalls.some(([r, c]) => r === row && c === col);
    const nextWalls = exists
      ? inputConfig.gridWalls.filter(([r, c]) => !(r === row && c === col))
      : ([...inputConfig.gridWalls, [row, col]] as [number, number][]);
    const nextInput = { ...inputConfig, gridWalls: nextWalls };
    setInputConfig(nextInput);
    runSimulation(code, mode, nextInput);
  };

  const handleShareLink = () => {
    const hash = encodePlaygroundShareHash({
      mode,
      code,
      array: mode === "array" ? inputConfig.array : undefined,
      target: mode === "array" ? inputConfig.target : undefined,
    });
    if (hash) {
      const url = `${window.location.origin}/playground#${hash}`;
      navigator.clipboard.writeText(url);
      window.history.replaceState(null, "", `#${hash}`);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2200);
    }
  };

  const handleMarkSolved = (taskId: string) => {
    setSolvedTaskIds((prev) => {
      if (prev.includes(taskId)) return prev;
      const next = [...prev, taskId];
      try {
        localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Log indices map for visual timeline markers
  const logFrameSet = useMemo(() => {
    const set = new Set<number>();
    execResult.logs.forEach((lg) => {
      if (lg.type === "log") set.add(lg.stepIndex);
    });
    return set;
  }, [execResult.logs]);

  const modePresets = PLAYGROUND_PRESETS.filter((p) => p.mode === mode);
  const bugCount = PLAYGROUND_CHALLENGES.filter((c) => c.kind === "bug-hunt").length;
  const questCount = PLAYGROUND_CHALLENGES.filter((c) => c.kind === "quest").length;

  return (
    <div className="min-h-screen py-6 sm:py-8 px-3 sm:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-5 overflow-x-clip">
      {/* ================= TOP STUDIO HEADER ================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 uppercase tracking-wide flex items-center gap-1">
              <Zap className="w-3 h-3" />
              Interactive Studio 2.0
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              5 Cấu trúc • Loop Guard • Variable Watch
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Terminal className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-500 shrink-0" />
            <span>Live Code Playground</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
            Viết thuật toán JavaScript trên Mảng, Mê cung 2D, Đồ thị, Cây &amp; Stack/List. Soi từng dòng code, theo dõi biến trực tiếp, săn Bug hoặc đọ Big-O!
          </p>
        </div>

        {/* Global Action Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsLibraryOpen(true)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 flex items-center gap-1.5 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 text-emerald-500" />
            <span>Thư viện ({snippets.length})</span>
          </button>

          <button
            type="button"
            onClick={handleShareLink}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 flex items-center gap-1.5 cursor-pointer"
          >
            {shareCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{shareCopied ? "Đã chép link!" : "Chia sẻ"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              runSimulation(code, mode, inputConfig);
              setMobilePane("stage");
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{isRunning ? "Đang chạy…" : "Chạy & Mô phỏng"}</span>
            <kbd className="hidden sm:inline-block px-1.5 py-[1px] rounded bg-black/20 text-[10px] font-mono border border-white/20">
              Ctrl+↵
            </kbd>
          </button>
        </div>
      </div>

      {isSharedCode && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100"
        >
          <p>
            <strong>Đây là code người khác chia sẻ.</strong> Bạn đọc qua rồi bấm Chạy. Bài đang viết của bạn vẫn được giữ.
          </p>
          <button
            type="button"
            onClick={handleReturnToDraft}
            className="shrink-0 self-start sm:self-auto px-3 py-2 rounded-xl text-xs font-bold border border-amber-600/40 hover:bg-amber-500/15 transition-colors cursor-pointer"
          >
            Về bài của tôi
          </button>
        </div>
      )}

      {/* ================= ARENA & SCENE RIBBON ================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Arena Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
          <button
            type="button"
            onClick={() => handleSwitchArena("sandbox")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              arenaMode === "sandbox"
                ? "bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Tự do (Sandbox)</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchArena("bug-hunt")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              arenaMode === "bug-hunt"
                ? "bg-rose-500 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Bug className="w-3.5 h-3.5" />
            <span>Săn Bug ({bugCount})</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchArena("quest")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              arenaMode === "quest"
                ? "bg-amber-500 text-slate-950 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Quests ({questCount})</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchArena("benchmark")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              arenaMode === "benchmark"
                ? "bg-sky-500 text-slate-950 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>Benchmark Big-O</span>
          </button>
        </div>

        {/* Scene Structure Switcher (in Sandbox) */}
        {arenaMode === "sandbox" && (
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100/80 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
            {MODE_TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectMode(id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === id
                    ? "bg-emerald-500 text-slate-950 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Arena Drawer (Bug Hunt / Quests / Benchmark) */}
      <PlaygroundArenaDrawer
        arenaMode={arenaMode}
        code={code}
        activeTaskId={activeTaskId}
        solvedTaskIds={solvedTaskIds}
        onSelectTask={handleSelectChallengeTask}
        onLoadCodeIntoEditor={(nextCode) => {
          setCode(nextCode);
          runSimulation(nextCode, mode, inputConfig);
        }}
        onMarkTaskSolved={handleMarkSolved}
      />

      {/* Preset Selector Strip (when in Sandbox mode) */}
      {arenaMode === "sandbox" && (
        <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
            Mẫu {MODE_TABS.find((m) => m.id === mode)?.label}:
          </span>
          {modePresets.map((preset) => {
            const active = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 shadow-2xs"
                    : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500/30"
                }`}
                title={preset.description}
              >
                <span>{preset.title}</span>
                <span className="text-[10px] font-mono opacity-75">{preset.badge}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Mobile Sticky Split View Toggle */}
      <div className="lg:hidden sticky top-14 z-20 flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <button
          type="button"
          onClick={() => setMobilePane("editor")}
          className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === "editor"
              ? "bg-white dark:bg-slate-800 text-emerald-500 shadow-xs"
              : "text-slate-500"
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Code &amp; Dữ liệu</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("stage")}
          className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === "stage"
              ? "bg-white dark:bg-slate-800 text-emerald-500 shadow-xs"
              : "text-slate-500"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Mô phỏng ({currentStepIndex + 1}/{Math.max(frames.length, 1)})</span>
        </button>
      </div>

      {/* ================= MAIN WORKSPACE SPLIT ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (7 cols): IDE CODE EDITOR + ADAPTIVE INPUT STUDIO */}
        <div
          className={`lg:col-span-7 space-y-4 ${
            mobilePane === "editor" ? "block" : "hidden lg:block"
          }`}
        >
          <PlaygroundCodeEditor
            code={code}
            onChange={setCode}
            onRun={() => runSimulation(code, mode, inputConfig)}
            onResetDefault={() => {
              const p = getPresetById(selectedPresetId);
              if (p) handleSelectPreset(p.id);
            }}
            mode={mode}
            activeLine={isDirty ? undefined : currentFrame.line}
            errorLine={execResult.compileErrorLine}
            isDirty={isDirty}
          />

          <PlaygroundInputStudio
            key={`${mode}-${inputSyncKey}`}
            mode={mode}
            input={inputConfig}
            onChangeInput={setInputConfig}
            onApplyAndRun={(nextIn) => runSimulation(code, mode, nextIn)}
          />
        </div>

        {/* RIGHT COLUMN (5 cols): MULTI-MODE STAGE + PLAYBACK + DEBUGGER */}
        <div
          className={`lg:col-span-5 space-y-4 ${
            mobilePane === "stage" ? "block" : "hidden lg:block"
          }`}
        >
          {/* Visual Stage Card */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3.5">
            {/* Stage Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Sân khấu Mô phỏng
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {soundEnabled && (
                  <select
                    value={waveform}
                    onChange={(e) => setWaveform(e.target.value as SoundWaveform)}
                    aria-label="Kiểu âm thanh"
                    className="px-1.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                  >
                    <option value="triangle">Tri</option>
                    <option value="sine">Sine</option>
                    <option value="square">8-Bit</option>
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  title={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                  Bước {currentStepIndex + 1} / {Math.max(frames.length, 1)}
                </span>
              </div>
            </div>

            {/* Step Description Callout */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 text-xs font-medium text-slate-700 dark:text-slate-200 min-h-[40px] flex items-center justify-between gap-2">
              <span>{currentFrame.description}</span>
              {currentFrame.line && (
                <span className="text-[10px] font-mono text-amber-500 shrink-0 font-bold">
                  L{currentFrame.line}
                </span>
              )}
            </div>

            {/* 5-Mode Renderer */}
            <PlaygroundVisualStage
              frame={currentFrame}
              arrayView={arrayView}
              onArrayViewChange={setArrayView}
              onToggleGridWall={handleToggleGridWall}
              canEditGrid={mode === "grid" && arenaMode === "sandbox"}
            />

            {/* Timeline Scrubber with Event & Log Bookmarks */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="relative pt-1">
                {frames.length > 1 && frames.length <= 120 && (
                  <div className="flex justify-between px-1 mb-1 h-1.5 items-center pointer-events-none">
                    {frames.map((f, idx) => {
                      const hasLog = logFrameSet.has(idx);
                      const isSwap = Boolean(f.swapping?.length || f.gridCurrent || f.treeSwapIndices);
                      return (
                        <span
                          key={idx}
                          className={`w-1 h-1 rounded-full ${
                            hasLog
                              ? "bg-sky-400 scale-150"
                              : isSwap
                              ? "bg-rose-400"
                              : "bg-slate-300 dark:bg-slate-700"
                          }`}
                        />
                      );
                    })}
                  </div>
                )}

                <input
                  type="range"
                  min={0}
                  max={Math.max(frames.length - 1, 0)}
                  value={currentStepIndex}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setCurrentStepIndex(Number(e.target.value));
                  }}
                  className="w-full accent-emerald-500 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                />
              </div>

              {/* Playback Controls & Speed */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStepIndex(0);
                    }}
                    className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    title="Về đầu"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStepIndex((p) => Math.max(0, p - 1));
                    }}
                    disabled={currentStepIndex === 0}
                    className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    title="Bước trước (←)"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (currentStepIndex >= frames.length - 1) setCurrentStepIndex(0);
                      setIsPlaying((p) => !p);
                    }}
                    className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/25 cursor-pointer"
                    title={isPlaying ? "Tạm dừng (Space)" : "Phát (Space)"}
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStepIndex((p) => Math.min(frames.length - 1, p + 1));
                    }}
                    disabled={currentStepIndex >= frames.length - 1}
                    className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    title="Bước tiếp (→)"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1 text-[11px]">
                  {[
                    [680, "0.5x"],
                    [380, "1x"],
                    [160, "2x"],
                    [65, "4x"],
                  ].map(([spd, label]) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setSpeed(Number(spd))}
                      className={`px-2 py-1 rounded-lg font-mono font-bold cursor-pointer ${
                        speed === spd
                          ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Live Debugger Panel: Variable Watch + Metrics + Synced Console */}
          <PlaygroundDebuggerPanel
            currentFrame={currentFrame}
            prevFrame={prevFrame}
            compileError={execResult.compileError}
            compileErrorLine={execResult.compileErrorLine}
            stats={execResult.stats}
            durationMs={execResult.durationMs}
            logs={execResult.logs}
            onClearLogs={() => setExecResult((prev) => ({ ...prev, logs: [] }))}
            onJumpToStep={(idx) => {
              setIsPlaying(false);
              setCurrentStepIndex(Math.max(0, Math.min(frames.length - 1, idx)));
            }}
          />
        </div>
      </div>

      {/* Personal Snippet Library Modal */}
      <PlaygroundLibraryModal
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        snippets={snippets}
        currentMode={mode}
        onSaveCurrent={(title) => {
          const updated = saveSnippetToLibrary({ title, mode, code });
          setSnippets(updated);
        }}
        onLoadSnippet={(snip) => {
          setArenaMode("sandbox");
          setMode(snip.mode);
          setCode(snip.code);
          runSimulation(snip.code, snip.mode, inputConfig);
        }}
        onDeleteSnippet={(id) => {
          setSnippets(deleteSnippetFromLibrary(id));
        }}
      />
    </div>
  );
}
