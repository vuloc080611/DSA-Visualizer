"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import confetti from "canvas-confetti";
import {
  getStoredCompletedAlgorithms,
  EVENT_PROGRESS_UPDATED,
} from "@/lib/roadmap";
import {
  getChapterForLesson,
  isCourseLessonUnlocked,
  getCourseFrontierLesson,
  getCourseNavigationContext,
} from "@/lib/course";
import {
  getLessonStages,
  updateLessonStage,
  EVENT_STAGES_UPDATED,
  DEFAULT_STAGE_PROGRESS,
} from "@/lib/course/progress";
import { CourseLesson, LessonStageProgress } from "@/lib/course/types";

const SIDEBAR_STORAGE_KEY = "dsa_studio_sidebar_open";

export function useStudioProgress(
  lesson: CourseLesson,
  initialStage: 1 | 2 | 3 | 4 = 2,
  /** Only the guided course (/learn) asks for lessons in order; /visualizer is always open. */
  enforceSequence = false
) {
  const [isCompletedInRoadmap, setIsCompletedInRoadmap] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [hasLoadedProgress, setHasLoadedProgress] = useState(false);
  const [skippedLessonId, setSkippedLessonId] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState<1 | 2 | 3 | 4>(initialStage);
  const [stageProgress, setStageProgress] = useState<LessonStageProgress>({
    ...DEFAULT_STAGE_PROGRESS,
  });

  // 3-Panel Studio Layout States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLessonPanelOpen, setIsLessonPanelOpen] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved !== null) {
        setIsSidebarOpen(saved === "true" && window.innerWidth >= 1024);
      }
    }
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const storedCompleted = getStoredCompletedAlgorithms();
    setCompletedIds(storedCompleted);
    setIsCompletedInRoadmap(storedCompleted.includes(lesson.id));
    setStageProgress(getLessonStages(lesson.id));
    setHasLoadedProgress(true);

    const handleProgress = (e: Event) => {
      const detail = (e as CustomEvent<string[] | undefined>).detail;
      const ids = detail || getStoredCompletedAlgorithms();
      setCompletedIds(ids);
      setIsCompletedInRoadmap(ids.includes(lesson.id));
    };

    const handleStages = (e: Event) => {
      const detail = (
        e as CustomEvent<{ lessonId?: string; progress?: LessonStageProgress } | undefined>
      ).detail;
      if (detail?.lessonId === lesson.id && detail.progress) {
        setStageProgress(detail.progress);
      } else {
        setStageProgress(getLessonStages(lesson.id));
      }
    };

    window.addEventListener(EVENT_PROGRESS_UPDATED, handleProgress);
    window.addEventListener(EVENT_STAGES_UPDATED, handleStages);
    return () => {
      window.removeEventListener(EVENT_PROGRESS_UPDATED, handleProgress);
      window.removeEventListener(EVENT_STAGES_UPDATED, handleStages);
    };
  }, [lesson.id]);

  const chapter = useMemo(() => getChapterForLesson(lesson.id), [lesson.id]);
  const courseNav = useMemo(() => getCourseNavigationContext(lesson.id), [lesson.id]);
  const isLessonUnlocked = useMemo(
    () =>
      !enforceSequence ||
      !hasLoadedProgress ||
      skippedLessonId === lesson.id ||
      isCourseLessonUnlocked(lesson.id, completedIds),
    [enforceSequence, hasLoadedProgress, skippedLessonId, lesson.id, completedIds]
  );
  const skipSequence = useCallback(() => setSkippedLessonId(lesson.id), [lesson.id]);
  const frontierLesson = useMemo(
    () => getCourseFrontierLesson(completedIds),
    [completedIds]
  );

  const handleUpdateStage = useCallback(
    (patch: Partial<LessonStageProgress>) => {
      const updated = updateLessonStage(lesson.id, patch, Boolean(lesson.codeChallenge));
      setStageProgress(updated);
      if (updated.isPassed && !isCompletedInRoadmap) {
        setIsCompletedInRoadmap(true);
        setCompletedIds(getStoredCompletedAlgorithms());
        confetti({
          disableForReducedMotion: true,
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
      return updated;
    },
    [lesson.id, lesson.codeChallenge, isCompletedInRoadmap]
  );

  return {
    isCompletedInRoadmap,
    completedIds,
    hasLoadedProgress,
    activeStage,
    setActiveStage,
    stageProgress,
    isSidebarOpen,
    handleToggleSidebar,
    isLessonPanelOpen,
    setIsLessonPanelOpen,
    chapter,
    courseNav,
    isLessonUnlocked,
    skipSequence,
    frontierLesson,
    handleUpdateStage,
  };
}
