"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Algorithm, Step } from "@/lib/types";
import { playTone } from "@/lib/utils";
import {
  getChallengePrompt,
  getChallengeHint,
  calculateChallengeRank,
  ChallengeFeedback,
  ChallengeStats,
} from "@/lib/challenge";

interface UseVisualizerChallengeOptions {
  algorithm?: Algorithm;
  lessonTitle: string;
  steps: Step[];
  currentStepIndex: number;
  setCurrentStepIndex: React.Dispatch<React.SetStateAction<number>>;
  onRandomize: () => void;
  onVictory: () => void;
}

export function useVisualizerChallenge({
  algorithm,
  lessonTitle,
  steps,
  currentStepIndex,
  setCurrentStepIndex,
  onRandomize,
  onVictory,
}: UseVisualizerChallengeOptions) {
  const [isChallengeMode, setIsChallengeMode] = useState(false);
  const [challengeHearts, setChallengeHearts] = useState(3);
  const [challengeScore, setChallengeScore] = useState(0);
  const [challengeStreak, setChallengeStreak] = useState(0);
  const [challengeMaxStreak, setChallengeMaxStreak] = useState(0);
  const [challengeMistakes, setChallengeMistakes] = useState(0);
  const [challengeTotalActions, setChallengeTotalActions] = useState(0);
  const [challengeHintsUsed, setChallengeHintsUsed] = useState(0);
  const [challengeElapsedSeconds, setChallengeElapsedSeconds] = useState(0);
  const [challengeSelectedIndices, setChallengeSelectedIndices] = useState<number[]>([]);
  const [challengeFeedback, setChallengeFeedback] = useState<ChallengeFeedback | null>(null);
  const [challengeActiveHint, setChallengeActiveHint] = useState<string | null>(null);
  const [isChallengeVictoryModalOpen, setIsChallengeVictoryModalOpen] = useState(false);
  const [isChallengeGameOver, setIsChallengeGameOver] = useState(false);

  const triggerChallengeVictory = useCallback(() => {
    onVictory();
    setIsChallengeVictoryModalOpen(true);
  }, [onVictory]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (isChallengeMode && !isChallengeVictoryModalOpen && !isChallengeGameOver) {
      timer = setInterval(() => {
        setChallengeElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isChallengeMode, isChallengeVictoryModalOpen, isChallengeGameOver]);

  const handleRestartChallenge = useCallback(() => {
    onRandomize();
    setCurrentStepIndex(0);
    setChallengeHearts(3);
    setChallengeScore(0);
    setChallengeStreak(0);
    setChallengeMaxStreak(0);
    setChallengeMistakes(0);
    setChallengeTotalActions(0);
    setChallengeHintsUsed(0);
    setChallengeElapsedSeconds(0);
    setChallengeSelectedIndices([]);
    setChallengeFeedback(null);
    setChallengeActiveHint(null);
    setIsChallengeGameOver(false);
    setIsChallengeVictoryModalOpen(false);
  }, [onRandomize, setCurrentStepIndex]);

  const handleChallengeSelectIndex = useCallback(
    (idx: number) => {
      if (isChallengeGameOver || isChallengeVictoryModalOpen) return;
      setChallengeSelectedIndices((prev) => {
        if (prev.includes(idx)) {
          return prev.filter((i) => i !== idx);
        }
        if (prev.length < 2) {
          return [...prev, idx];
        }
        return [prev[1], idx];
      });
      playTone(320 + idx * 30, "sine", 0.04, 0.03);
    },
    [isChallengeGameOver, isChallengeVictoryModalOpen]
  );

  const recordMistake = useCallback(
    (message: string, hint?: string) => {
      const nextHearts = challengeHearts - 1;
      setChallengeHearts(nextHearts);
      setChallengeMistakes((prev) => prev + 1);
      setChallengeStreak(0);
      setChallengeFeedback({ type: "error", message, hint });
      playTone(180, "sawtooth", 0.1, 0.08);

      if (nextHearts <= 0) {
        setIsChallengeGameOver(true);
        setIsChallengeVictoryModalOpen(true);
      }
    },
    [challengeHearts]
  );

  const handleChallengeSelectNode = useCallback(
    (nodeId: string) => {
      if (isChallengeGameOver || isChallengeVictoryModalOpen) return;
      const nextStep = steps[currentStepIndex + 1];
      setChallengeTotalActions((prev) => prev + 1);

      if (nextStep && nextStep.currentNode === nodeId) {
        const nextStreak = challengeStreak + 1;
        setChallengeStreak(nextStreak);
        setChallengeMaxStreak((prev) => Math.max(prev, nextStreak));
        setChallengeScore((prev) => prev + 20 * nextStreak);
        setChallengeFeedback({
          type: "success",
          message: `Chính xác! Đỉnh '${nodeId}' được lấy ra xử lý tiếp theo (+${20 * nextStreak} XP)!`,
        });
        playTone(550, "triangle", 0.08, 0.05);

        if (currentStepIndex + 1 >= steps.length - 1) {
          triggerChallengeVictory();
        } else {
          setCurrentStepIndex((prev) => prev + 1);
        }
      } else {
        recordMistake(
          `Chưa đúng! Đỉnh '${nodeId}' chưa phải là đỉnh tiếp theo cần duyệt!`,
          `Gợi ý: Kiểm tra thứ tự các đỉnh trong hàng đợi / ngăn xếp!`
        );
      }
    },
    [
      isChallengeGameOver,
      isChallengeVictoryModalOpen,
      steps,
      currentStepIndex,
      challengeStreak,
      triggerChallengeVictory,
      setCurrentStepIndex,
      recordMistake,
    ]
  );

  const handleChallengeSwap = useCallback(() => {
    if (challengeSelectedIndices.length !== 2) return;
    const [i, j] = challengeSelectedIndices;
    const nextStep = steps[currentStepIndex + 1];
    setChallengeTotalActions((prev) => prev + 1);

    if (
      nextStep &&
      nextStep.swapping &&
      nextStep.swapping.includes(i) &&
      nextStep.swapping.includes(j)
    ) {
      const nextStreak = challengeStreak + 1;
      setChallengeStreak(nextStreak);
      setChallengeMaxStreak((prev) => Math.max(prev, nextStreak));
      setChallengeScore((prev) => prev + 20 * nextStreak);
      setChallengeFeedback({
        type: "success",
        message: `Chính xác! Đã hoán đổi vị trí [${i}] và [${j}] thành công (+${20 * nextStreak} XP)!`,
      });
      setChallengeSelectedIndices([]);
      setChallengeActiveHint(null);
      playTone(600, "triangle", 0.07, 0.05);

      if (currentStepIndex + 1 >= steps.length - 1) {
        triggerChallengeVictory();
      } else {
        setCurrentStepIndex((prev) => prev + 1);
      }
    } else {
      recordMistake(
        `Chưa đúng! Trong lượt này cặp [${i}] và [${j}] không cần hoán đổi (hoặc chưa đến lượt xét)!`,
        `Gợi ý: Xem kỹ chiều duyệt và quy tắc so sánh của ${algorithm?.name || lessonTitle}!`
      );
    }
  }, [
    challengeSelectedIndices,
    steps,
    currentStepIndex,
    challengeStreak,
    triggerChallengeVictory,
    setCurrentStepIndex,
    recordMistake,
    algorithm?.name,
    lessonTitle,
  ]);

  const handleChallengeNoSwap = useCallback(() => {
    if (challengeSelectedIndices.length !== 2) return;
    const [i, j] = challengeSelectedIndices;
    const nextStep = steps[currentStepIndex + 1];
    setChallengeTotalActions((prev) => prev + 1);

    const isNextSwapping =
      nextStep &&
      nextStep.swapping &&
      nextStep.swapping.includes(i) &&
      nextStep.swapping.includes(j);

    if (!isNextSwapping) {
      const nextStreak = challengeStreak + 1;
      setChallengeStreak(nextStreak);
      setChallengeMaxStreak((prev) => Math.max(prev, nextStreak));
      setChallengeScore((prev) => prev + 20 * nextStreak);
      setChallengeFeedback({
        type: "success",
        message: `Chính xác! Cặp [${i}] và [${j}] đã đúng thứ tự nên không cần hoán đổi (+${20 * nextStreak} XP)!`,
      });
      setChallengeSelectedIndices([]);
      setChallengeActiveHint(null);
      playTone(550, "sine", 0.06, 0.04);

      if (currentStepIndex + 1 >= steps.length - 1) {
        triggerChallengeVictory();
      } else {
        setCurrentStepIndex((prev) => prev + 1);
      }
    } else {
      recordMistake(
        `Chưa đúng! Cặp [${i}] và [${j}] đang sai thứ tự nên bắt buộc phải hoán đổi!`
      );
    }
  }, [
    challengeSelectedIndices,
    steps,
    currentStepIndex,
    challengeStreak,
    triggerChallengeVictory,
    setCurrentStepIndex,
    recordMistake,
  ]);

  const handleChallengeConfirmSelection = useCallback(() => {
    if (challengeSelectedIndices.length === 0) return;
    const idx = challengeSelectedIndices[0];
    const nextStep = steps[currentStepIndex + 1];
    setChallengeTotalActions((prev) => prev + 1);

    if (algorithm?.id === "binary-search" && nextStep && nextStep.pivot === idx) {
      const nextStreak = challengeStreak + 1;
      setChallengeStreak(nextStreak);
      setChallengeMaxStreak((prev) => Math.max(prev, nextStreak));
      setChallengeScore((prev) => prev + 25 * nextStreak);
      setChallengeFeedback({
        type: "success",
        message: `Chính xác! Vị trí mid = ${idx} là trung điểm chính xác (+${25 * nextStreak} XP)!`,
      });
      setChallengeSelectedIndices([]);
      setChallengeActiveHint(null);
      playTone(650, "triangle", 0.07, 0.05);

      if (currentStepIndex + 1 >= steps.length - 1) {
        triggerChallengeVictory();
      } else {
        setCurrentStepIndex((prev) => prev + 1);
      }
    } else {
      recordMistake(`Chưa đúng! Vị trí [${idx}] không phải là điểm cần chọn ở bước này.`);
    }
  }, [
    challengeSelectedIndices,
    steps,
    currentStepIndex,
    algorithm?.id,
    challengeStreak,
    triggerChallengeVictory,
    setCurrentStepIndex,
    recordMistake,
  ]);

  const handleChallengeUseHint = useCallback(() => {
    if (!algorithm) return;
    setChallengeHintsUsed((prev) => prev + 1);
    setChallengeScore((prev) => Math.max(0, prev - 5));
    const hint = getChallengeHint(algorithm, steps[currentStepIndex], steps[currentStepIndex + 1]);
    setChallengeActiveHint(hint);
  }, [algorithm, steps, currentStepIndex]);

  const handleChallengeGiveUp = useCallback(() => {
    setIsChallengeGameOver(true);
    setIsChallengeVictoryModalOpen(true);
  }, []);

  const challengePrompt = useMemo(
    () =>
      algorithm
        ? getChallengePrompt(algorithm, steps[currentStepIndex] || {}, steps[currentStepIndex + 1])
        : { prompt: "" },
    [algorithm, steps, currentStepIndex]
  );

  const challengeStats: ChallengeStats = useMemo(
    () => ({
      score: challengeScore,
      hearts: challengeHearts,
      maxHearts: 3,
      streak: challengeStreak,
      maxStreak: challengeMaxStreak,
      hintsUsed: challengeHintsUsed,
      mistakes: challengeMistakes,
      totalActions: challengeTotalActions,
      elapsedSeconds: challengeElapsedSeconds,
      rank: calculateChallengeRank(challengeMistakes, challengeHintsUsed, challengeTotalActions),
    }),
    [
      challengeScore,
      challengeHearts,
      challengeStreak,
      challengeMaxStreak,
      challengeHintsUsed,
      challengeMistakes,
      challengeTotalActions,
      challengeElapsedSeconds,
    ]
  );

  return {
    isChallengeMode,
    setIsChallengeMode,
    challengeHearts,
    challengeScore,
    challengeStreak,
    challengeElapsedSeconds,
    challengeSelectedIndices,
    challengeFeedback,
    challengeActiveHint,
    isChallengeVictoryModalOpen,
    setIsChallengeVictoryModalOpen,
    isChallengeGameOver,
    challengePrompt,
    challengeStats,
    handleRestartChallenge,
    handleChallengeSelectIndex,
    handleChallengeSelectNode,
    handleChallengeSwap,
    handleChallengeNoSwap,
    handleChallengeConfirmSelection,
    handleChallengeUseHint,
    handleChallengeGiveUp,
  };
}
