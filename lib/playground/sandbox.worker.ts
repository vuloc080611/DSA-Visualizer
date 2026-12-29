import { runCodeChallenge } from "@/lib/course/codeRunner";
import { executePlaygroundCode, runPlaygroundChallengeCheck } from "./sandboxEngine";
import type { SandboxJob } from "./sandboxClient";
import { lockDownWorker } from "./workerLockdown";

const reply = lockDownWorker(globalThis);

globalThis.addEventListener("message", (event) => {
  const job = (event as MessageEvent<SandboxJob>).data;
  switch (job.type) {
    case "playground":
      return reply(executePlaygroundCode(job.code, job.mode, job.input, job.functionName));
    case "challenge":
      return reply(runPlaygroundChallengeCheck(job.code, job.task));
    case "lesson":
      return reply(runCodeChallenge(job.code, job.spec));
  }
}, { once: true });
