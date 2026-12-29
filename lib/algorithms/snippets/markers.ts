import type { AlgorithmCode, CodeLanguage } from "@/lib/types";

/**
 * Snippets are written with a trailing `//@4,5` (`#@4,5` in Python) on the line to highlight for
 * steps whose `codeLine` is 4 or 5. Keeping the marker on the line itself means every language
 * highlights the right statement no matter how long its version is, and editing a snippet cannot
 * silently shift the highlight.
 */
export type MarkedCode = Record<CodeLanguage, string>;

export type StepLines = Record<CodeLanguage, Record<number, number>>;

export const CODE_LANGUAGES: CodeLanguage[] = ["java", "cpp", "python", "typescript"];

const MARKER = /\s*(?:\/\/|#)@([\d,]+)$/;

export function parseMarkedCode(marked: MarkedCode): { code: AlgorithmCode; stepLines: StepLines } {
  const code = {} as AlgorithmCode;
  const stepLines = {} as StepLines;

  for (const language of CODE_LANGUAGES) {
    stepLines[language] = {};
    code[language] = marked[language]
      .split("\n")
      .map((line, index) => {
        const marker = line.match(MARKER);
        if (!marker) return line;
        for (const key of marker[1].split(",")) stepLines[language][Number(key)] = index + 1;
        return line.slice(0, marker.index);
      })
      .join("\n");
  }

  return { code, stepLines };
}
