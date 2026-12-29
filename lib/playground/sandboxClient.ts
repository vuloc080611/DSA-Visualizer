import type { JudgeRunResult } from "@/lib/course/codeRunner";
import type { CodeChallengeSpec } from "@/lib/course/types";
import type {
  BenchmarkReport,
  PlaygroundChallengeRunResult,
  PlaygroundChallengeTask,
  PlaygroundExecutionResult,
  PlaygroundInputConfig,
  PlaygroundMode,
} from "./types";

/**
 * Every run gets a fresh worker that is terminated afterwards. The engine has its own loop
 * guards; this deadline catches what they cannot see, such as runaway recursion or a slow regex.
 */
const HARD_TIMEOUT_MS = 4000;

type PlaygroundJob = {
  type: "playground";
  code: string;
  mode: PlaygroundMode;
  input: PlaygroundInputConfig;
  functionName?: string;
};
type ChallengeJob = { type: "challenge"; code: string; task: PlaygroundChallengeTask };
type LessonJob = { type: "lesson"; code: string; spec: CodeChallengeSpec };

export type SandboxJob = PlaygroundJob | ChallengeJob | LessonJob;
export type BenchmarkJob = {
  code: string;
  referenceId: string;
  arrayType: BenchmarkReport["arrayType"];
};

function runInWorker<Result>(worker: Worker, job: SandboxJob | BenchmarkJob): Promise<Result> {
  return new Promise<Result>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error("Đã dừng vì code chạy quá lâu. Hãy kiểm tra vòng lặp hoặc đệ quy.")),
      HARD_TIMEOUT_MS
    );
    worker.onmessage = (event: MessageEvent<Result>) => {
      clearTimeout(timer);
      resolve(event.data);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      clearTimeout(timer);
      reject(new Error(event.message || "Không khởi động được trình chạy code."));
    };
    worker.postMessage(job);
  }).finally(() => worker.terminate());
}

const sandboxWorker = () => new Worker(new URL("./sandbox.worker.ts", import.meta.url));
const messageOf = (err: unknown) => (err instanceof Error ? err.message : String(err));

export async function runPlayground(
  job: Omit<PlaygroundJob, "type">
): Promise<PlaygroundExecutionResult> {
  try {
    return await runInWorker(sandboxWorker(), { type: "playground", ...job });
  } catch (err) {
    const message = messageOf(err);
    return {
      success: false,
      frames: [],
      logs: [
        {
          type: "error",
          message: `Lỗi: ${message}`,
          timestamp: new Date().toLocaleTimeString("vi-VN", { hour12: false }),
          stepIndex: 0,
        },
      ],
      compileError: message,
      durationMs: 0,
      stats: { stepsCount: 0, comparisons: 0, swaps: 0 },
    };
  }
}

export async function checkPlaygroundChallenge(
  code: string,
  task: PlaygroundChallengeTask
): Promise<PlaygroundChallengeRunResult> {
  try {
    return await runInWorker(sandboxWorker(), { type: "challenge", code, task });
  } catch (err) {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: task.testCases.length,
      results: [],
      compileError: messageOf(err),
    };
  }
}

export async function judgeLessonCode(code: string, spec: CodeChallengeSpec): Promise<JudgeRunResult> {
  try {
    return await runInWorker(sandboxWorker(), { type: "lesson", code, spec });
  } catch (err) {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: spec.testCases.length,
      results: [],
      logs: [],
      compileError: messageOf(err),
    };
  }
}

export async function benchmarkCode(job: BenchmarkJob): Promise<BenchmarkReport> {
  try {
    return await runInWorker(
      new Worker(new URL("./benchmark.worker.ts", import.meta.url)),
      job
    );
  } catch (err) {
    return {
      referenceId: job.referenceId,
      referenceName: job.referenceId,
      arrayType: job.arrayType,
      points: [],
      error: messageOf(err),
    };
  }
}
