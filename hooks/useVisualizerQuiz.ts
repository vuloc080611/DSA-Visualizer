"use client";

import { useState, useEffect, useCallback } from "react";
import { Algorithm, Step } from "@/lib/types";
import { generateQuizQuestions, QuizQuestion } from "@/lib/quiz";

interface UseVisualizerQuizOptions {
  algorithm?: Algorithm;
  steps: Step[];
  currentStepIndex: number;
  onPausePlayback: () => void;
}

export function useVisualizerQuiz({
  algorithm,
  steps,
  currentStepIndex,
  onPausePlayback,
}: UseVisualizerQuizOptions) {
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<QuizQuestion | null>(null);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [answeredQuestionIds, setAnsweredQuestionIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!algorithm || steps.length === 0) return;
    const questions = generateQuizQuestions(steps, algorithm);
    setQuizQuestions(questions);
    setAnsweredQuestionIds(new Set());
  }, [algorithm, steps]);

  useEffect(() => {
    if (!isQuizMode || isQuizModalOpen || quizQuestions.length === 0) return;

    const pendingQuestion = quizQuestions.find(
      (q) => q.stepIndex === currentStepIndex && !answeredQuestionIds.has(q.id)
    );

    if (pendingQuestion) {
      onPausePlayback();
      setActiveQuestion(pendingQuestion);
      setIsQuizModalOpen(true);
    }
  }, [
    currentStepIndex,
    isQuizMode,
    isQuizModalOpen,
    quizQuestions,
    answeredQuestionIds,
    onPausePlayback,
  ]);

  const handleQuizAnswer = useCallback(
    (isCorrect: boolean, points: number) => {
      if (!activeQuestion) return;
      setAnsweredQuestionIds((prev) => new Set(prev).add(activeQuestion.id));

      if (isCorrect) {
        setQuizScore((prev) => prev + points);
        setQuizStreak((prev) => prev + 1);
      } else {
        setQuizStreak(0);
      }
    },
    [activeQuestion]
  );

  const handleQuizContinue = useCallback(() => {
    setIsQuizModalOpen(false);
    setActiveQuestion(null);
  }, []);

  const handleToggleQuiz = useCallback(() => {
    setIsQuizMode((prev) => !prev);
  }, []);

  return {
    isQuizMode,
    quizQuestions,
    activeQuestion,
    isQuizModalOpen,
    setIsQuizModalOpen,
    quizScore,
    quizStreak,
    handleQuizAnswer,
    handleQuizContinue,
    handleToggleQuiz,
  };
}
