"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import confetti from "canvas-confetti";
import { Algorithm, GraphData, Step } from "@/lib/types";
import {
  generateRandomArray,
  generateNearlySortedArray,
  generateReversedArray,
  playStepSound,
  playTone,
  getPitchForValue,
  playCompletionSweep,
} from "@/lib/utils";
import { shouldIgnoreShortcut } from "@/lib/keyboard";
import { decodeVisualizerState } from "@/lib/visualizerUrl";

interface UseVisualizerPlaybackOptions {
  algorithm?: Algorithm;
}

export function useVisualizerPlayback({
  algorithm,
}: UseVisualizerPlaybackOptions) {
  const [arrayData, setArrayData] = useState<number[]>(
    algorithm?.defaultArray
      ? [...algorithm.defaultArray]
      : algorithm?.defaultTreeValues
      ? [...algorithm.defaultTreeValues]
      : []
  );
  const [target, setTarget] = useState<number | undefined>(algorithm?.defaultTarget);
  const [gridWalls, setGridWalls] = useState<[number, number][]>(
    algorithm?.defaultGrid?.walls ? [...algorithm.defaultGrid.walls] : []
  );
  const [gridStart, setGridStart] = useState<[number, number]>(
    algorithm?.defaultGrid?.start || [7, 4]
  );
  const [gridEnd, setGridEnd] = useState<[number, number]>(
    algorithm?.defaultGrid?.end || [7, 20]
  );
  const [graph, setGraph] = useState<GraphData | undefined>(algorithm?.defaultGraph);
  const [startNode, setStartNode] = useState<string | undefined>(algorithm?.defaultGraph?.nodes[0].id);
  const [steps, setSteps] = useState<Step[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [soundEnabled, setSoundEnabled] = useState(false);
  // Steps wait for the address bar: running the sample first would jump to its last step and celebrate.
  const [isUrlRead, setIsUrlRead] = useState(false);
  // Where a shared link asked to begin; cleared as soon as the learner changes the input.
  const entryRef = useRef({ step: 0, autoplay: false });

  const initSteps = useCallback(
    (
      arr?: number[],
      tgt?: number,
      walls?: [number, number][],
      start?: [number, number],
      end?: [number, number]
    ) => {
      const activeArr = arr || arrayData;
      const activeTgt = tgt !== undefined ? tgt : target;
      const activeWalls = walls !== undefined ? walls : gridWalls;
      const activeStart = start || gridStart;
      const activeEnd = end || gridEnd;

      if (!algorithm) return;
      const generated = algorithm.generateSteps({
        array: activeArr,
        treeValues: activeArr,
        target: activeTgt,
        graph,
        startNode,
        walls: activeWalls,
        start: activeStart,
        end: activeEnd,
        rows: algorithm.defaultGrid?.rows,
        cols: algorithm.defaultGrid?.cols,
      });
      setSteps(generated);
      setCurrentStepIndex(Math.min(entryRef.current.step, generated.length - 1));
      setIsPlaying(entryRef.current.autoplay);
    },
    [algorithm, arrayData, target, gridWalls, gridStart, gridEnd, graph, startNode]
  );

  // Restore input and position from the address bar.
  useEffect(() => {
    if (!algorithm) return;
    const fromUrl = decodeVisualizerState(algorithm, window.location.search);
    const wantsLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    entryRef.current = { step: fromUrl.step, autoplay: fromUrl.autoplay && !wantsLessMotion };
    if (fromUrl.array) setArrayData(fromUrl.array);
    if (fromUrl.target !== undefined) setTarget(fromUrl.target);
    if (fromUrl.walls && fromUrl.start && fromUrl.end) {
      setGridWalls(fromUrl.walls);
      setGridStart(fromUrl.start);
      setGridEnd(fromUrl.end);
    }
    if (fromUrl.graph) setGraph(fromUrl.graph);
    const nextStart = fromUrl.startNode ?? fromUrl.graph?.nodes[0].id;
    if (nextStart) setStartNode(nextStart);
    setIsUrlRead(true);
  }, [algorithm]);

  useEffect(() => {
    if (isUrlRead) initSteps();
  }, [initSteps, isUrlRead]);

  // Audio & Confetti trigger on step change
  useEffect(() => {
    if (!steps || steps.length === 0) return;
    const currentStep = steps[currentStepIndex];
    if (!currentStep) return;

    if (soundEnabled) {
      if (currentStepIndex === steps.length - 1) {
        if (currentStep.array && currentStep.array.length > 0 && algorithm?.category === "sorting") {
          playCompletionSweep(currentStep.array);
        } else {
          playStepSound("complete");
        }
      } else if (currentStep.array && currentStep.array.length > 0) {
        const minVal = Math.min(...currentStep.array);
        const maxVal = Math.max(...currentStep.array);

        if (currentStep.swapping && currentStep.swapping.length > 0) {
          const vals = currentStep.swapping
            .map((idx) => currentStep.array![idx])
            .filter((v) => v !== undefined);
          playStepSound("swap", vals, minVal, maxVal);
        } else if (currentStep.highlights && currentStep.highlights.length > 0) {
          const vals = currentStep.highlights
            .map((idx) => currentStep.array![idx])
            .filter((v) => v !== undefined);
          playStepSound("compare", vals, minVal, maxVal);
        } else if (currentStep.pivot !== undefined) {
          const pivotVal = currentStep.array[currentStep.pivot];
          playStepSound("compare", [pivotVal], minVal, maxVal);
        }
      } else if (currentStep.activeNodeValue !== undefined) {
        playStepSound("compare", [currentStep.activeNodeValue], 0, 100);
      } else if (currentStep.currentCell) {
        const dist = currentStep.cellMetrics?.distance ?? currentStepIndex;
        playTone(
          getPitchForValue(dist, 0, Math.max(steps.length, 25), 220, 780),
          "sine",
          0.035,
          0.035
        );
      } else if (currentStep.currentNode) {
        playTone(
          getPitchForValue(currentStepIndex, 0, Math.max(steps.length, 10), 260, 680),
          "sine",
          0.04,
          0.035
        );
      } else if (currentStep.currentDpCell) {
        const [row, col] = currentStep.currentDpCell;
        playTone(220 + row * 70 + col * 45, "triangle", 0.04, 0.035);
      } else if (currentStep.nQueensBoard) {
        if (currentStep.isBacktracking) {
          playTone(180, "sawtooth", 0.06, 0.05);
        } else if (currentStep.queenConflicts && currentStep.queenConflicts.length > 0) {
          playTone(240, "square", 0.03, 0.03);
        } else if (currentStep.currentQueen) {
          const [r, c] = currentStep.currentQueen;
          playTone(320 + r * 70 + c * 35, "sine", 0.05, 0.04);
        }
      } else if (currentStep.trie) {
        const depth = currentStep.trieActivePath?.length || 1;
        playTone(280 + depth * 70, "sine", 0.04, 0.035);
      } else if (currentStep.kmpText) {
        if (currentStep.kmpState === "found" || currentStep.kmpState === "match") {
          const pIdx = currentStep.kmpPatternIndex ?? 0;
          playTone(320 + pIdx * 45, "sine", 0.04, 0.035);
        } else if (currentStep.kmpState === "mismatch" || currentStep.kmpState === "lps-jump") {
          playTone(190, "sawtooth", 0.035, 0.03);
        }
      } else if (currentStep.dsuEdges) {
        const considering = currentStep.dsuEdges.find((e) => e.status === "considering");
        if (considering) {
          playTone(300 + (considering.weight || 0) * 30, "triangle", 0.04, 0.035);
        }
      } else if (currentStep.segTree) {
        playTone(
          getPitchForValue(currentStepIndex, 0, Math.max(steps.length, 12), 260, 680),
          "sine",
          0.04,
          0.035
        );
      } else if (currentStep.inDegree) {
        const count = currentStep.topoOrder?.length || 0;
        playTone(260 + count * 65, "sine", 0.05, 0.04);
      } else if (currentStep.lcsTable) {
        const [i, j] = currentStep.currentLcsCell || [0, 0];
        playTone(220 + i * 35 + j * 25, "triangle", 0.035, 0.03);
      }
    }

    if (currentStepIndex === steps.length - 1 && steps.length > 1) {
      confetti({
        disableForReducedMotion: true,
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#10b981", "#3b82f6", "#f59e0b", "#ec4899"],
      });
    }
  }, [currentStepIndex, steps, soundEnabled, algorithm?.category]);

  // Animation Timer Loop
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (isPlaying) {
      if (currentStepIndex >= steps.length - 1) {
        setIsPlaying(false);
      } else {
        timer = setTimeout(() => {
          setCurrentStepIndex((prev) => {
            if (prev >= steps.length - 1) {
              setIsPlaying(false);
              return prev;
            }
            return prev + 1;
          });
        }, speed);
      }
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isPlaying, currentStepIndex, steps.length, speed]);

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreShortcut(e)) return;
      if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        if (currentStepIndex < steps.length - 1) {
          setCurrentStepIndex((prev) => prev + 1);
        }
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        if (currentStepIndex > 0) {
          setCurrentStepIndex((prev) => prev - 1);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentStepIndex, steps.length]);

  const handleGridChange = useCallback(
    (
      nextWalls: [number, number][],
      nextStart: [number, number],
      nextEnd: [number, number]
    ) => {
      entryRef.current = { step: 0, autoplay: false };
      setGridWalls(nextWalls);
      setGridStart(nextStart);
      setGridEnd(nextEnd);
      initSteps(arrayData, target, nextWalls, nextStart, nextEnd);
    },
    [arrayData, target, initSteps]
  );

  const handlePlayPause = useCallback(() => {
    if (currentStepIndex >= steps.length - 1) {
      setCurrentStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  }, [currentStepIndex, steps.length]);

  const handleNext = useCallback(() => {
    setCurrentStepIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
  }, [steps.length]);

  const handlePrev = useCallback(() => {
    setCurrentStepIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const handleReset = useCallback(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, []);

  const handleRandomize = useCallback(() => {
    entryRef.current = { step: 0, autoplay: false };
    const newArr = generateRandomArray(10, 10, 99);
    setArrayData(newArr);
    initSteps(newArr, target);
  }, [initSteps, target]);

  const handleNearlySorted = useCallback(() => {
    entryRef.current = { step: 0, autoplay: false };
    const newArr = generateNearlySortedArray(10);
    setArrayData(newArr);
    initSteps(newArr, target);
  }, [initSteps, target]);

  const handleReversed = useCallback(() => {
    entryRef.current = { step: 0, autoplay: false };
    const newArr = generateReversedArray(10);
    setArrayData(newArr);
    initSteps(newArr, target);
  }, [initSteps, target]);

  const handleCustomInput = useCallback(
    (customArr: number[], customTgt?: number) => {
      entryRef.current = { step: 0, autoplay: false };
      setArrayData(customArr);
      if (customTgt !== undefined) {
        setTarget(customTgt);
      }
      initSteps(customArr, customTgt !== undefined ? customTgt : target);
    },
    [initSteps, target]
  );

  const handleGraphInput = useCallback((nextGraph: GraphData, nextStart?: string) => {
    entryRef.current = { step: 0, autoplay: false };
    setGraph(nextGraph);
    setStartNode(nextStart ?? nextGraph.nodes[0].id);
  }, []);

  const currentStep = steps[currentStepIndex] || {
    description: "Đang tải dữ liệu thuật toán...",
  };

  return {
    arrayData,
    target,
    gridWalls,
    gridStart,
    gridEnd,
    graph,
    startNode,
    steps,
    currentStep,
    currentStepIndex,
    setCurrentStepIndex,
    isPlaying,
    setIsPlaying,
    speed,
    setSpeed,
    soundEnabled,
    setSoundEnabled,
    handleGridChange,
    handlePlayPause,
    handleNext,
    handlePrev,
    handleReset,
    handleRandomize,
    handleNearlySorted,
    handleReversed,
    handleCustomInput,
    handleGraphInput,
  };
}
