"use client";

import { useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Shuffle,
  TrendingDown,
  SlidersHorizontal,
  Sparkles,
  Check,
  Trash2,
  Gamepad2,
  Upload,
  FileText,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MAX_ITEMS } from "@/lib/inputRules";

interface ControlPanelProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
  currentStepIndex: number;
  totalSteps: number;
  onSeek: (step: number) => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  soundEnabled: boolean;
  onSoundToggle: () => void;
  // Quiz Mode
  isQuizMode?: boolean;
  onQuizToggle?: () => void;
  // Customization
  category: string;
  onRandomize?: () => void;
  onNearlySorted?: () => void;
  onReversed?: () => void;
  onCustomInput?: (array: number[], target?: number) => void;
  currentArray?: number[];
  currentTarget?: number;
  /** Returns a message when the list cannot be visualized. */
  checkInput?: (numbers: number[]) => string | null;
  onGraphInput?: () => void;
  onGraphReset?: () => void;
}

export function ControlPanel({
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  onReset,
  currentStepIndex,
  totalSteps,
  onSeek,
  speed,
  onSpeedChange,
  soundEnabled,
  onSoundToggle,
  isQuizMode = false,
  onQuizToggle,
  category,
  onRandomize,
  onNearlySorted,
  onReversed,
  onCustomInput,
  currentArray,
  currentTarget,
  checkInput,
  onGraphInput,
  onGraphReset,
}: ControlPanelProps) {
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customTab, setCustomTab] = useState<"manual" | "file">("manual");
  const [customArrayStr, setCustomArrayStr] = useState(currentArray?.join(", ") ?? "");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [customTargetStr, setCustomTargetStr] = useState(
    currentTarget !== undefined ? String(currentTarget) : ""
  );
  const [inputError, setInputError] = useState("");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setInputError("");

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        let numbers: number[] = [];

        if (file.name.endsWith(".json")) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            numbers = parsed.filter((n) => typeof n === "number");
          } else if (parsed.array && Array.isArray(parsed.array)) {
            numbers = parsed.array.filter((n: unknown): n is number => typeof n === "number");
          }
        } else {
          // CSV or TXT
          numbers = text
            .split(/[\r\n,;\s]+/)
            .map((s) => s.trim())
            .filter((s) => s.length > 0)
            .map(Number)
            .filter((n) => !isNaN(n));
        }

        if (numbers.length < 3) {
          setInputError("Tệp cần chứa ít nhất 3 số nguyên hợp lệ.");
          return;
        }

        const finalNumbers = numbers.slice(0, MAX_ITEMS);
        setCustomArrayStr(finalNumbers.join(", "));
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Định dạng không hợp lệ";
        setInputError("Lỗi đọc tệp: " + message);
      }
    };
    reader.readAsText(file);
  };

  const handleApplyCustom = () => {
    try {
      const numbers = customArrayStr
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map((s) => {
          const num = Number(s);
          if (isNaN(num)) throw new Error("Vui lòng chỉ nhập số hợp lệ.");
          return num;
        });

      const problem = checkInput?.(numbers);
      if (problem) {
        setInputError(problem);
        return;
      }

      let parsedTarget: number | undefined = undefined;
      if (customTargetStr.trim().length > 0) {
        parsedTarget = Number(customTargetStr.trim());
        if (isNaN(parsedTarget)) {
          setInputError("Target phải là một số hợp lệ.");
          return;
        }
      }

      setInputError("");
      onCustomInput?.(numbers, parsedTarget);
      setShowCustomModal(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Dữ liệu nhập không hợp lệ.";
      setInputError(message);
    }
  };

  const speedOptions = [
    { label: "0.5x", value: 1000 },
    { label: "1x", value: 500 },
    { label: "2x", value: 250 },
    { label: "4x", value: 100 },
  ];

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4 transition-colors">
      {/* Top row: Main Controls + Speed + Sound */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Playback Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Reset */}
          <button
            onClick={onReset}
            className="p-2.5 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700"
            title="Quay về bước đầu tiên"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Prev */}
          <button
            onClick={onPrev}
            disabled={currentStepIndex <= 0 || isPlaying}
            className="p-2.5 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-slate-200 dark:border-slate-700"
            title="Bước trước đó"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Play / Pause (Hero button) */}
          <button
            onClick={onPlayPause}
            className={cn(
              "px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 shadow-md transition-all duration-200",
              isPlaying
                ? "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/25"
                : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/25"
            )}
            title={isPlaying ? "Tạm dừng" : "Bắt đầu chạy"}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-white" />
                <span>Tạm dừng</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>{currentStepIndex >= totalSteps - 1 ? "Chạy lại" : "Chạy"}</span>
              </>
            )}
          </button>

          {/* Next */}
          <button
            onClick={onNext}
            disabled={currentStepIndex >= totalSteps - 1 || isPlaying}
            className="p-2.5 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-slate-200 dark:border-slate-700"
            title="Bước kế tiếp"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Controls */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Tốc độ:</span>
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
            {speedOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onSpeedChange(opt.value)}
                className={cn(
                  "px-2.5 py-1 text-xs font-semibold rounded-lg transition-all",
                  speed === opt.value
                    ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Quiz Mode Toggle */}
          {onQuizToggle && (
            <button
              onClick={onQuizToggle}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-2 rounded-xl border transition-all text-xs font-semibold",
                isQuizMode
                  ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800 shadow-sm ring-1 ring-amber-400"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200"
              )}
              title={isQuizMode ? "Đang bật chế độ Thử Thách (Quiz Mode)" : "Bật chế độ Thử Thách / Luyện phỏng vấn LeetCode"}
            >
              <Gamepad2 className={cn("w-4 h-4", isQuizMode ? "text-amber-500 animate-bounce" : "text-slate-400")} />
              <span className="hidden sm:inline">Thử thách</span>
              <span
                className={cn(
                  "text-[9px] uppercase px-1.5 py-0.5 rounded font-bold",
                  isQuizMode
                    ? "bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200"
                    : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                )}
              >
                {isQuizMode ? "Bật" : "Quiz"}
              </span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={onSoundToggle}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-2 rounded-xl border transition-all text-xs font-semibold",
              soundEnabled
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800 shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-600 dark:hover:text-slate-200"
            )}
            title={soundEnabled ? "Tắt âm thanh giải thuật" : "Bật âm thanh cao độ theo giá trị (Pitch Audio)"}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-emerald-500 animate-pulse" />
                <span className="hidden sm:inline">Pitch Audio</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" />
                <span className="hidden sm:inline">Bật tiếng</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress Bar / Step Slider */}
      <div className="space-y-1.5 pt-1">
        <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-mono">
          <span>Tiến trình giải thuật</span>
          <span>
            Bước <strong className="text-slate-900 dark:text-white">{currentStepIndex + 1}</strong> / {totalSteps}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={Math.max(totalSteps - 1, 0)}
          value={currentStepIndex}
          onChange={(e) => onSeek(Number(e.target.value))}
          disabled={isPlaying}
          className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500 disabled:opacity-50"
        />
      </div>

      {/* Bottom Row: Data Generation Options */}
      {(onRandomize || onCustomInput || onGraphInput) && (
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          {category === "pathfinding" ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Mê cung:</span>
              {onRandomize && (
                <button
                  onClick={onRandomize}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <Shuffle className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Tạo tường 30%</span>
                </button>
              )}
              {onNearlySorted && (
                <button
                  onClick={onNearlySorted}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Mê cung ziczac</span>
                </button>
              )}
              {onReversed && (
                <button
                  onClick={onReversed}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa tường</span>
                </button>
              )}
            </div>
          ) : category === "graph" ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Đồ thị:</span>
              <button
                type="button"
                onClick={onRandomize}
                disabled={isPlaying}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
              >
                <Shuffle className="w-3.5 h-3.5 text-emerald-500" />
                <span>Ngẫu nhiên</span>
              </button>
              {onGraphReset && (
                <button
                  type="button"
                  onClick={onGraphReset}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Về đồ thị mẫu</span>
                </button>
              )}
            </div>
          ) : category === "tree" ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Dữ liệu cây:</span>
              {onNearlySorted && (
                <button
                  onClick={onNearlySorted}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Dãy số mẫu</span>
                </button>
              )}
              {onRandomize && (
                <button
                  onClick={onRandomize}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <Shuffle className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Sinh số ngẫu nhiên</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Dữ liệu mẫu:</span>

              {onRandomize && (
                <button
                  onClick={onRandomize}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <Shuffle className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Ngẫu nhiên</span>
                </button>
              )}

              {onNearlySorted && (
                <button
                  onClick={onNearlySorted}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Gần sắp xếp</span>
                </button>
              )}

              {onReversed && (
                <button
                  onClick={onReversed}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                  <span>Đảo ngược</span>
                </button>
              )}
            </div>
          )}

          {onCustomInput && (
            <button
              onClick={() => {
                setCustomArrayStr(currentArray?.join(", ") ?? "");
                setInputError("");
                setShowCustomModal(true);
              }}
              disabled={isPlaying}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 disabled:opacity-50 transition-colors border border-emerald-200 dark:border-emerald-800"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{category === "tree" ? "Tùy chỉnh dãy số cây..." : "Tùy chỉnh mảng..."}</span>
            </button>
          )}

          {onGraphInput && (
            <button
              type="button"
              onClick={onGraphInput}
              disabled={isPlaying}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 disabled:opacity-50 transition-colors border border-emerald-200 dark:border-emerald-800"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Nhập đồ thị của bạn...</span>
            </button>
          )}
        </div>
      )}

      {/* Custom Input Modal */}
      {showCustomModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-input-title"
          onKeyDown={(e) => e.key === "Escape" && setShowCustomModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 id="custom-input-title" className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-500" />
                <span>Tùy chỉnh dữ liệu đầu vào</span>
              </h3>
              <button
                onClick={() => setShowCustomModal(false)}
                aria-label="Đóng"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Tab switch */}
            <div className="flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setCustomTab("manual")}
                className={cn(
                  "flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  customTab === "manual"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                )}
              >
                ✏️ Nhập tay
              </button>
              <button
                onClick={() => setCustomTab("file")}
                className={cn(
                  "flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5",
                  customTab === "file"
                    ? "bg-emerald-500 text-white shadow-xs font-bold"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                )}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>📥 Tải tệp lên</span>
              </button>
            </div>

            {customTab === "manual" ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Nhập các số nguyên phân cách bằng dấu phẩy hoặc khoảng trắng (3 đến {category === "tree" ? 12 : MAX_ITEMS} phần tử).
                </p>

                <div>
                  <label
                    htmlFor="custom-array"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    {category === "tree" ? "Các số chèn vào cây, theo thứ tự:" : "Các phần tử mảng:"}
                  </label>
                  <input
                    id="custom-array"
                    type="text"
                    autoFocus
                    placeholder="Ví dụ: 35, 12, 89, 45, 60, 23, 78"
                    value={customArrayStr}
                    onChange={(e) => setCustomArrayStr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Kéo thả hoặc chọn tệp .csv, .json, hoặc .txt từ máy tính để tự động trích xuất các số.
                </p>

                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-5 text-center hover:border-emerald-500 transition-colors">
                  <input
                    type="file"
                    id="panel-file-upload"
                    accept=".csv,.json,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label htmlFor="panel-file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                    <FileText className="w-8 h-8 text-slate-400 hover:text-emerald-500 transition-colors" />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {uploadedFileName ? uploadedFileName : "Chọn hoặc kéo thả tệp tại đây"}
                    </span>
                    <span className="text-[10px] text-slate-400">.csv, .json, .txt (tối đa {MAX_ITEMS} số)</span>
                  </label>
                </div>

                {customArrayStr && (
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border text-xs font-mono text-slate-600 dark:text-slate-300 break-all max-h-16 overflow-y-auto">
                    [{customArrayStr}]
                  </div>
                )}
              </div>
            )}

            {(category === "searching" || category === "array") && (
              <div>
                <label
                  htmlFor="custom-target"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Giá trị mục tiêu (Target):
                </label>
                <input
                  id="custom-target"
                  type="number"
                  placeholder="Ví dụ: 45"
                  value={customTargetStr}
                  onChange={(e) => setCustomTargetStr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>
            )}

            {inputError && (
              <p role="alert" className="text-xs text-rose-500 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{inputError}</span>
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setShowCustomModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={handleApplyCustom}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-600 shadow-md shadow-emerald-500/25 flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Áp dụng dữ liệu</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
