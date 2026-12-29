"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { getAlgorithmById } from "@/lib/algorithms";
import { VisualizerCanvas } from "@/components/VisualizerCanvas";
import { ControlPanel } from "@/components/ControlPanel";
import { ComplexityBadge } from "@/components/ComplexityBadge";
import { generateRandomWalls, generateStaircaseWalls } from "@/lib/algorithms/pathfinding";
import { QuizModal } from "@/components/QuizModal";
import { ExportModal } from "@/components/ExportModal";
import { ChallengeHUD } from "@/components/challenge/ChallengeHUD";
import { ChallengeHintBanner } from "@/components/challenge/ChallengeHintBanner";
import { ChallengeVictoryModal } from "@/components/challenge/ChallengeVictoryModal";
import { ALL_COURSE_LESSONS, getLessonById } from "@/lib/course";
import { StudioSyllabusSidebar } from "@/components/studio/StudioSyllabusSidebar";
import { StudioLessonPanel } from "@/components/studio/StudioLessonPanel";
import { StageTheoryView } from "@/components/studio/StageTheoryView";
import { StagePracticeView } from "@/components/studio/StagePracticeView";
import { StageCodeJudgeView } from "@/components/studio/StageCodeJudgeView";
import { ConceptSandboxWidget } from "@/components/studio/ConceptSandboxWidget";
import { useStudioProgress } from "@/hooks/useStudioProgress";
import { useVisualizerPlayback } from "@/hooks/useVisualizerPlayback";
import { encodeVisualizerState, takesArrayInput } from "@/lib/visualizerUrl";
import { checkArrayInput } from "@/lib/inputRules";
import { graphRuleOf, randomGraph } from "@/lib/graphInput";
import { GraphInputDialog } from "@/components/GraphInputDialog";
import { PresentationView } from "@/components/PresentationView";
import { useVisualizerQuiz } from "@/hooks/useVisualizerQuiz";
import { useVisualizerChallenge } from "@/hooks/useVisualizerChallenge";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Share2,
  Check,
  HelpCircle,
  Camera,
  Eye,
  Gamepad2,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Lock,
  Code2,
  Terminal,
  Presentation,
  Play,
  Pause,
} from "lucide-react";

interface VisualizerClientProps {
  algorithmId?: string;
  lessonId?: string;
  initialStage?: 1 | 2 | 3 | 4;
}

export function VisualizerClient({
  algorithmId,
  lessonId,
  initialStage = 2,
}: VisualizerClientProps) {
  const resolvedId = lessonId || algorithmId || "course-intro";
  const lesson = getLessonById(resolvedId) || ALL_COURSE_LESSONS[0];
  const algorithm = lesson.algorithmId ? getAlgorithmById(lesson.algorithmId) : undefined;

  const [copiedLink, setCopiedLink] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isGraphInputOpen, setIsGraphInputOpen] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const takesArray = Boolean(algorithm && takesArrayInput(algorithm));
  const takesGraph = Boolean(algorithm && graphRuleOf(algorithm.id));

  const progress = useStudioProgress(lesson, initialStage, Boolean(lessonId));
  const playback = useVisualizerPlayback({ algorithm });

  const {
    hasLoadedProgress,
    isLessonUnlocked,
    stageProgress,
    handleUpdateStage,
  } = progress;
  const { setIsPlaying, steps, currentStepIndex } = playback;

  const pausePlayback = useCallback(() => {
    setIsPlaying(false);
  }, [setIsPlaying]);

  const quiz = useVisualizerQuiz({
    algorithm,
    steps,
    currentStepIndex,
    onPausePlayback: pausePlayback,
  });

  const handleChallengeVictory = useCallback(() => {
    handleUpdateStage({ demoCompleted: true, practicePassed: true });
  }, [handleUpdateStage]);

  const challenge = useVisualizerChallenge({
    algorithm,
    lessonTitle: lesson.title,
    steps,
    currentStepIndex,
    setCurrentStepIndex: playback.setCurrentStepIndex,
    onRandomize: playback.handleRandomize,
    onVictory: handleChallengeVictory,
  });

  // Mark demoCompleted when user watches simulation to the final step
  useEffect(() => {
    if (!hasLoadedProgress || !isLessonUnlocked || !algorithm) return;
    if (
      steps.length > 1 &&
      currentStepIndex === steps.length - 1 &&
      !stageProgress.demoCompleted
    ) {
      handleUpdateStage({ demoCompleted: true });
    }
  }, [
    currentStepIndex,
    steps.length,
    stageProgress.demoCompleted,
    algorithm,
    hasLoadedProgress,
    isLessonUnlocked,
    handleUpdateStage,
  ]);

  const handleShare = () => {
    const query = algorithm
      ? encodeVisualizerState(algorithm, {
          array: playback.arrayData,
          target: playback.target,
          walls: playback.gridWalls,
          start: playback.gridStart,
          end: playback.gridEnd,
          graph: playback.graph,
          startNode: playback.startNode,
          step: playback.currentStepIndex,
        })
      : "";
    const path = `${window.location.pathname}${query ? `?${query}` : ""}`;
    window.history.replaceState(null, "", path);
    navigator.clipboard.writeText(`${window.location.origin}${path}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const exitPresentation = useCallback(() => setIsPresenting(false), []);

  if (algorithm && isPresenting) {
    return (
      <PresentationView
        algorithm={algorithm}
        step={playback.currentStep}
        stepIndex={playback.currentStepIndex}
        totalSteps={steps.length}
        isPlaying={playback.isPlaying}
        arraySize={playback.arrayData.length}
        onPrev={playback.handlePrev}
        onNext={playback.handleNext}
        onPlayPause={playback.handlePlayPause}
        onExit={exitPresentation}
      />
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Studio Top Control Ribbon */}
      <div className="sticky top-0 z-30 w-full max-w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3 shadow-2xs">
        {/* Left Side: Sidebar Toggle & Chapter Context */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          <button
            onClick={progress.handleToggleSidebar}
            className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border cursor-pointer shrink-0 ${
              progress.isSidebarOpen
                ? "bg-slate-100 dark:bg-slate-800 text-[#e06c53] border-slate-300 dark:border-slate-700"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white"
            }`}
            title={progress.isSidebarOpen ? "Ẩn danh mục khóa học" : "Hiện danh mục khóa học"}
          >
            {progress.isSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Khóa học</span>
          </button>

          {progress.chapter && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span className="font-mono text-[#e06c53] font-bold">[{progress.chapter.code}]</span>
              <span className="truncate">{progress.chapter.title}</span>
              <span className="text-[10px] text-slate-400 font-mono">
                • Bài {progress.courseNav.indexInChapter}/{progress.chapter.lessonIds.length}
              </span>
            </div>
          )}

          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 hidden md:block" />

          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
            <span className="font-mono text-[#e06c53] mr-1.5 text-sm">{lesson.code}</span>
            {lesson.title}
          </h1>
        </div>

        {/* Right Side: Quick Action Pills & Lesson Panel Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Lesson Pass Status Pill (Earned strictly by passing stages & code) */}
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-xs ${
              progress.isCompletedInRoadmap
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40"
                : "bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800"
            }`}
            title={
              progress.isCompletedInRoadmap
                ? "Bạn đã Pass bài học này!"
                : lesson.codeChallenge
                ? "Hoàn tất Lý thuyết, Kiểm tra Quiz và Pass 100% Test Cases Code để qua bài"
                : "Hoàn tất Lý thuyết, Tương tác và Quiz để qua bài"
            }
          >
            {progress.isCompletedInRoadmap ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span className="hidden sm:inline">
              {progress.isCompletedInRoadmap ? "Đã Pass" : "Chưa Pass"}
            </span>
          </div>

          {algorithm && (
            <>
              {progress.activeStage === 2 && !challenge.isChallengeMode && (
                <button
                  type="button"
                  onClick={() => setIsPresenting(true)}
                  className="flex items-center whitespace-nowrap p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors cursor-pointer"
                  title="Phóng to để chiếu trên lớp"
                  aria-label="Trình chiếu toàn màn hình"
                >
                  <Presentation className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="hidden lg:inline ml-1">Trình chiếu</span>
                </button>
              )}

              <Link
                href={`/playground?alg=${algorithm.id}`}
                className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors flex items-center"
                title="Mở thuật toán này trong Live Code Playground"
                aria-label="Mở trong Playground"
              >
                <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                <span className="hidden lg:inline ml-1">Playground</span>
              </Link>

              <button
                onClick={() => setIsExportModalOpen(true)}
                className="flex items-center whitespace-nowrap p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors cursor-pointer"
                title="Xuất Video / Ảnh động / Snapshot PNG"
                aria-label="Xuất ảnh hoặc video"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-500" />
                <span className="hidden md:inline ml-1">Xuất ảnh</span>
              </button>
            </>
          )}

          {/* Share button */}
          <button
            onClick={handleShare}
            className="flex items-center whitespace-nowrap p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors cursor-pointer"
            title="Sao chép link giữ nguyên dữ liệu và bước đang xem"
            aria-label="Sao chép link giữ nguyên dữ liệu và bước đang xem"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
            <span className="hidden md:inline ml-1">{copiedLink ? "Đã chép" : "Chia sẻ"}</span>
          </button>

          {/* Toggle Right Lesson Panel (shown in Stage 2 Visualizer) */}
          {algorithm && progress.activeStage === 2 && (
            <button
              onClick={() => progress.setIsLessonPanelOpen((prev) => !prev)}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border cursor-pointer ${
                progress.isLessonPanelOpen
                  ? "bg-slate-100 dark:bg-slate-800 text-[#e06c53] border-slate-300 dark:border-slate-700"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white"
              }`}
              title={progress.isLessonPanelOpen ? "Đóng bảng giải thích" : "Mở bảng giải thích & code"}
            >
              <span className="hidden sm:inline">Code</span>
              {progress.isLessonPanelOpen ? (
                <PanelRightClose className="w-4 h-4" />
              ) : (
                <PanelRightOpen className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main Studio 3-Panel Body */}
      <div className="flex-1 flex flex-col lg:flex-row w-full max-w-full relative">
        {/* ================= LEFT COLUMN: SYLLABUS SIDEBAR ================= */}
        <StudioSyllabusSidebar
          currentAlgorithmId={lesson.id}
          completedIds={progress.completedIds}
          isOpen={progress.isSidebarOpen}
          onToggle={progress.handleToggleSidebar}
        />

        {/* ================= CENTER COLUMN: 4-STAGE LEARNING WORKSPACE ================= */}
        <main className="flex-1 min-w-0 w-full p-3.5 sm:p-6 lg:p-8 space-y-5 sm:space-y-6 overflow-y-auto">
          {!progress.isLessonUnlocked ? (
            <div className="max-w-xl mx-auto my-12 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-5 shadow-lg">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-500">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  Chưa tới bài này
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {lesson.code}. {lesson.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Khóa học đi theo thứ tự, nên bạn nên qua bài trước đó
                  {progress.courseNav.prev ? (
                    <>
                      {" "}
                      (
                      <span className="text-[#e06c53] font-semibold">
                        {progress.courseNav.prev.code}. {progress.courseNav.prev.title}
                      </span>
                      )
                    </>
                  ) : null}{" "}
                  trước. Nếu đã nắm phần đó, bạn cứ xem luôn.
                </p>
              </div>
              {progress.frontierLesson && (
                <Link
                  href={`/learn/${progress.frontierLesson.id}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#e06c53] hover:bg-[#d05c43] text-white font-bold text-sm shadow-lg shadow-[#e06c53]/25 transition-all"
                >
                  <span>
                    Học tiếp: {progress.frontierLesson.code}. {progress.frontierLesson.title}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              )}
              <button
                type="button"
                onClick={progress.skipSequence}
                className="block mx-auto px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Bỏ qua, xem luôn
              </button>
            </div>
          ) : (
            <>
              {/* Lesson Title & Big-O Header */}
              <div className="flex flex-col gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
                <div className="min-w-0">
                  {lessonId && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                    {progress.chapter && (
                      <span className="px-2 py-0.5 rounded-full bg-[#e06c53]/10 text-[#e06c53] font-bold border border-[#e06c53]/25">
                        Chương {progress.chapter.code}: {progress.chapter.title}
                      </span>
                    )}
                    <span>•</span>
                    <span className="font-mono font-semibold text-slate-400">{lesson.code}</span>
                  </div>
                  )}
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {lesson.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {lesson.subtitle}
                  </p>
                </div>

                {algorithm && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <ComplexityBadge label="Best" value={algorithm.complexity.best} />
                    <ComplexityBadge label="Average" value={algorithm.complexity.average} />
                    <ComplexityBadge label="Worst" value={algorithm.complexity.worst} />
                    <ComplexityBadge label="Space" value={algorithm.complexity.space} type="space" />
                  </div>
                )}
              </div>

              {/* 4-STAGE LEARNING STEPPER TABS */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 pb-1">
                {[
                  {
                    stage: 1 as const,
                    label: "1. Lý thuyết",
                    icon: BookOpen,
                    done: progress.stageProgress.theoryRead,
                  },
                  {
                    stage: 2 as const,
                    label: "2. Xem & Thử Demo",
                    icon: Eye,
                    done: progress.stageProgress.demoCompleted,
                  },
                  {
                    stage: 3 as const,
                    label: "3. Thực hành Quiz",
                    icon: HelpCircle,
                    done: progress.stageProgress.practicePassed,
                  },
                  ...(lesson.codeChallenge
                    ? [
                        {
                          stage: 4 as const,
                          label: "4. Code & Chấm bài",
                          icon: Code2,
                          done: progress.stageProgress.codePassed,
                        },
                      ]
                    : []),
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = progress.activeStage === tab.stage;
                  return (
                    <button
                      key={tab.stage}
                      onClick={() => progress.setActiveStage(tab.stage)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? "bg-[#e06c53] text-white border-[#e06c53] shadow-md shadow-[#e06c53]/25"
                          : tab.done
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/15"
                          : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {tab.done && !isActive ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Icon className="w-4 h-4" />
                      )}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* ================= STAGE 1: THEORY VIEW ================= */}
              {progress.activeStage === 1 && progress.chapter && (
                <StageTheoryView
                  lesson={lesson}
                  chapter={progress.chapter}
                  isFirstInChapter={progress.courseNav.indexInChapter === 1}
                  isLastInChapter={progress.courseNav.indexInChapter === progress.chapter.lessonIds.length}
                  isTheoryDone={progress.stageProgress.theoryRead}
                  onMarkTheoryDoneAndContinue={() => {
                    progress.handleUpdateStage({ theoryRead: true });
                    progress.setActiveStage(2);
                  }}
                />
              )}

              {/* ================= STAGE 2: DEMO / INTERACTIVE SANDBOX ================= */}
              {progress.activeStage === 2 && (
                <div className="space-y-6">
                  {algorithm ? (
                    <>
                      {/* Mode Selector Pill: Auto Visualizer vs Play-by-Hand Challenge */}
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                          <button
                            onClick={() => {
                              challenge.setIsChallengeMode(false);
                              playback.setIsPlaying(false);
                            }}
                            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                              !challenge.isChallengeMode
                                ? "bg-white dark:bg-slate-800 text-[#e06c53] shadow-sm border border-[#e06c53]/20"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                            }`}
                          >
                            <Eye className="w-4 h-4 text-[#e06c53]" />
                            <span>Mô phỏng tự động</span>
                          </button>

                          <button
                            onClick={() => {
                              challenge.setIsChallengeMode(true);
                              playback.setIsPlaying(false);
                              challenge.handleRestartChallenge();
                            }}
                            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                              challenge.isChallengeMode
                                ? "bg-gradient-to-r from-[#e06c53] to-amber-500 text-white shadow-md shadow-[#e06c53]/25"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                            }`}
                          >
                            <Gamepad2 className="w-4 h-4 text-amber-200" />
                            <span>Tự giải bằng tay (Challenge)</span>
                          </button>
                        </div>

                        {!challenge.isChallengeMode && (
                          <button
                            type="button"
                            onClick={playback.handlePlayPause}
                            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
                          >
                            {playback.isPlaying ? (
                              <Pause className="w-4 h-4 fill-current" />
                            ) : (
                              <Play className="w-4 h-4 fill-current" />
                            )}
                            <span>{playback.isPlaying ? "Tạm dừng" : "Chạy mô phỏng"}</span>
                          </button>
                        )}
                      </div>

                      {/* Interactive Canvas */}
                      <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-slate-950/80 p-2 sm:p-4 shadow-sm backdrop-blur-xs">
                        <VisualizerCanvas
                          currentStep={playback.currentStep}
                          category={algorithm.category}
                          arraySize={playback.arrayData.length}
                          onGridChange={
                            algorithm.category === "pathfinding" ? playback.handleGridChange : undefined
                          }
                          isChallengeMode={challenge.isChallengeMode}
                          selectedIndices={challenge.challengeSelectedIndices}
                          onSelectIndex={challenge.handleChallengeSelectIndex}
                          onSelectNode={challenge.handleChallengeSelectNode}
                        />
                      </div>

                      {/* Control Panel vs Challenge HUD */}
                      {challenge.isChallengeMode ? (
                        <div className="space-y-4">
                          <ChallengeHintBanner
                            prompt={challenge.challengePrompt.prompt}
                            feedback={challenge.challengeFeedback}
                            activeHint={challenge.challengeActiveHint}
                          />
                          <ChallengeHUD
                            hearts={challenge.challengeHearts}
                            maxHearts={3}
                            score={challenge.challengeScore}
                            streak={challenge.challengeStreak}
                            elapsedSeconds={challenge.challengeElapsedSeconds}
                            selectedIndices={challenge.challengeSelectedIndices}
                            canSwap={algorithm.category === "sorting"}
                            onSwap={challenge.handleChallengeSwap}
                            onNoSwap={challenge.handleChallengeNoSwap}
                            onConfirmSelection={
                              algorithm.id === "binary-search" || algorithm.category === "graph"
                                ? challenge.handleChallengeConfirmSelection
                                : undefined
                            }
                            onUseHint={challenge.handleChallengeUseHint}
                            onGiveUp={challenge.handleChallengeGiveUp}
                            onRestart={challenge.handleRestartChallenge}
                            isCompleted={playback.currentStepIndex >= playback.steps.length - 1}
                            isGameOver={challenge.isChallengeGameOver}
                          />
                        </div>
                      ) : (
                        <ControlPanel
                          isPlaying={playback.isPlaying}
                          onPlayPause={playback.handlePlayPause}
                          onNext={playback.handleNext}
                          onPrev={playback.handlePrev}
                          onReset={playback.handleReset}
                          currentStepIndex={playback.currentStepIndex}
                          totalSteps={playback.steps.length}
                          onSeek={(idx) => {
                            playback.setCurrentStepIndex(idx);
                            playback.setIsPlaying(false);
                          }}
                          speed={playback.speed}
                          onSpeedChange={playback.setSpeed}
                          soundEnabled={playback.soundEnabled}
                          onSoundToggle={() => playback.setSoundEnabled(!playback.soundEnabled)}
                          isQuizMode={quiz.isQuizMode}
                          onQuizToggle={quiz.handleToggleQuiz}
                          category={algorithm.category}
                          onRandomize={
                            algorithm.category === "pathfinding"
                              ? () =>
                                  playback.handleGridChange(
                                    generateRandomWalls(15, 25, playback.gridStart, playback.gridEnd, 0.28),
                                    playback.gridStart,
                                    playback.gridEnd
                                  )
                              : takesGraph
                              ? () => playback.handleGraphInput(randomGraph(algorithm.id))
                              : takesArray
                              ? playback.handleRandomize
                              : undefined
                          }
                          onNearlySorted={
                            algorithm.category === "pathfinding"
                              ? () =>
                                  playback.handleGridChange(
                                    generateStaircaseWalls(15, 25, playback.gridStart, playback.gridEnd),
                                    playback.gridStart,
                                    playback.gridEnd
                                  )
                              : takesArray
                              ? playback.handleNearlySorted
                              : undefined
                          }
                          onReversed={
                            algorithm.category === "pathfinding"
                              ? () => playback.handleGridChange([], playback.gridStart, playback.gridEnd)
                              : takesArray
                              ? playback.handleReversed
                              : undefined
                          }
                          onCustomInput={
                            takesArray ? playback.handleCustomInput : undefined
                          }
                          onGraphInput={takesGraph ? () => setIsGraphInputOpen(true) : undefined}
                          onGraphReset={
                            takesGraph && algorithm.defaultGraph && playback.graph !== algorithm.defaultGraph
                              ? () => playback.handleGraphInput(algorithm.defaultGraph!)
                              : undefined
                          }
                          currentArray={playback.arrayData}
                          currentTarget={playback.target}
                          checkInput={(numbers) => checkArrayInput(numbers, algorithm.id)}
                        />
                      )}

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            progress.handleUpdateStage({ demoCompleted: true });
                            progress.setActiveStage(3);
                          }}
                          className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-[#e06c53] hover:text-[#c2553d] dark:hover:text-[#f08a73] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>Làm quiz về thuật toán này</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-5">
                      <ConceptSandboxWidget
                        widgetType={lesson.interactiveWidget || "intro-roadmap"}
                        onInteractComplete={() => progress.handleUpdateStage({ demoCompleted: true })}
                      />
                      <div className="flex justify-end">
                        <button
                          onClick={() => {
                            progress.handleUpdateStage({ demoCompleted: true });
                            progress.setActiveStage(3);
                          }}
                          className="px-6 py-3 rounded-2xl bg-[#e06c53] hover:bg-[#d05c43] text-white font-bold text-sm shadow-lg shadow-[#e06c53]/25 flex items-center gap-2 cursor-pointer"
                        >
                          <span>Đã thử tương tác → Sang Chặng 3: Thực hành Quiz</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ================= STAGE 3: PRACTICE QUIZ VIEW ================= */}
              {progress.activeStage === 3 && (
                <StagePracticeView
                  lesson={lesson}
                  isPracticePassed={progress.stageProgress.practicePassed}
                  hasNextCodeStage={Boolean(lesson.codeChallenge)}
                  onPracticePassed={() => {
                    progress.handleUpdateStage({
                      theoryRead: true,
                      demoCompleted: true,
                      practicePassed: true,
                    });
                  }}
                  onContinueNextStage={() => progress.setActiveStage(4)}
                />
              )}

              {/* ================= STAGE 4: CODE & JUDGE VIEW ================= */}
              {progress.activeStage === 4 && lesson.codeChallenge && (
                <StageCodeJudgeView
                  lesson={lesson}
                  isCodePassed={progress.stageProgress.codePassed}
                  isLessonPassed={progress.isCompletedInRoadmap}
                  nextLesson={
                    progress.courseNav.next
                      ? {
                          id: progress.courseNav.next.id,
                          code: progress.courseNav.next.code,
                          title: progress.courseNav.next.title,
                        }
                      : null
                  }
                  onCodeAllPassed={() => {
                    progress.handleUpdateStage({ codePassed: true });
                  }}
                />
              )}

              {/* Bottom Lesson Navigation Bar */}
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {progress.courseNav.prev ? (
                  <Link
                    href={`/learn/${progress.courseNav.prev.id}`}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-[#e06c53] hover:text-[#e06c53] transition-all"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <div className="text-left min-w-0">
                      <div className="text-[10px] text-slate-400">
                        Bài trước ({progress.courseNav.prev.code})
                      </div>
                      <div className="font-bold truncate">{progress.courseNav.prev.title}</div>
                    </div>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {progress.courseNav.next ? (
                  progress.isCompletedInRoadmap ? (
                    <Link
                      href={`/learn/${progress.courseNav.next.id}`}
                      className="flex items-center justify-between sm:justify-end gap-2 px-4 py-2.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-all sm:ml-auto"
                    >
                      <div className="text-left sm:text-right min-w-0">
                        <div className="text-[10px] text-emerald-500/80">
                          Đã mở khóa • Bài tiếp theo ({progress.courseNav.next.code})
                        </div>
                        <div className="font-bold truncate">{progress.courseNav.next.title}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  ) : (
                    <div
                      title="Hoàn thành đủ các chặng (Lý thuyết, Quiz & Code) để mở khóa bài tiếp theo"
                      className="flex items-center justify-between sm:justify-end gap-2 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 text-xs font-semibold text-slate-400 dark:text-slate-500 cursor-not-allowed sm:ml-auto opacity-75"
                    >
                      <div className="text-left sm:text-right min-w-0">
                        <div className="text-[10px] text-slate-400">Pass đủ các chặng để mở khóa</div>
                        <div className="font-bold truncate">
                          {progress.courseNav.next.code}. {progress.courseNav.next.title}
                        </div>
                      </div>
                      <Lock className="w-4 h-4 shrink-0" />
                    </div>
                  )
                ) : (
                  <div />
                )}
              </div>
            </>
          )}
        </main>

        {/* ================= RIGHT COLUMN: STEP LESSON & PSEUDOCODE (Only Stage 2 Demo) ================= */}
        {progress.isLessonUnlocked && algorithm && progress.activeStage === 2 && (
          <StudioLessonPanel
            algorithm={algorithm}
            steps={playback.steps}
            currentStepIndex={playback.currentStepIndex}
            onStepChange={playback.setCurrentStepIndex}
            isOpen={progress.isLessonPanelOpen}
            onToggle={() => progress.setIsLessonPanelOpen(!progress.isLessonPanelOpen)}
            isSidebarCollapsed={!progress.isSidebarOpen}
            isCompleted={progress.isCompletedInRoadmap}
            nextLesson={
              progress.courseNav.next
                ? {
                    id: progress.courseNav.next.id,
                    name: `${progress.courseNav.next.code}. ${progress.courseNav.next.title}`,
                  }
                : null
            }
          />
        )}
      </div>

      {/* Interactive Quiz Practice Modal */}
      <QuizModal
        isOpen={quiz.isQuizModalOpen}
        question={quiz.activeQuestion}
        questionIndex={
          quiz.activeQuestion
            ? quiz.quizQuestions.findIndex((q) => q.id === quiz.activeQuestion?.id)
            : 0
        }
        totalQuestions={quiz.quizQuestions.length}
        score={quiz.quizScore}
        streak={quiz.quizStreak}
        onAnswer={quiz.handleQuizAnswer}
        onContinue={quiz.handleQuizContinue}
        onClose={() => quiz.setIsQuizModalOpen(false)}
      />

      {/* Export Snapshot & Video Modal */}
      {algorithm && (
        <ExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          algorithm={algorithm}
          currentStep={playback.currentStep}
          currentStepIndex={playback.currentStepIndex}
          totalSteps={playback.steps.length}
          onPlayFromStart={() => {
            playback.setCurrentStepIndex(0);
            playback.setIsPlaying(true);
          }}
        />
      )}

      {algorithm && isGraphInputOpen && playback.graph && (
        <GraphInputDialog
          algorithmId={algorithm.id}
          graph={playback.graph}
          startNode={playback.startNode}
          onApply={playback.handleGraphInput}
          onClose={() => setIsGraphInputOpen(false)}
        />
      )}

      {/* Challenge Mode Victory / Game Over Modal */}
      {algorithm && (
        <ChallengeVictoryModal
          isOpen={challenge.isChallengeVictoryModalOpen}
          isGameOver={challenge.isChallengeGameOver}
          algorithm={algorithm}
          stats={challenge.challengeStats}
          onRestart={challenge.handleRestartChallenge}
          onSwitchToVisualizer={() => {
            challenge.setIsChallengeVictoryModalOpen(false);
            challenge.setIsChallengeMode(false);
          }}
        />
      )}
    </div>
  );
}
