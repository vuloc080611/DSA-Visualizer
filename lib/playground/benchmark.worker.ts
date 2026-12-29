import { runHeadToHeadBenchmark } from "./benchmark";
import type { BenchmarkJob } from "./sandboxClient";
import { lockDownWorker } from "./workerLockdown";

const reply = lockDownWorker(globalThis);

globalThis.addEventListener("message", (event) => {
  const job = (event as MessageEvent<BenchmarkJob>).data;
  reply(runHeadToHeadBenchmark(job.code, job.referenceId, job.arrayType));
}, { once: true });
