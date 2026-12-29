import { useCallback, useSyncExternalStore } from "react";
import { CODE_LANGUAGES } from "@/lib/algorithms/snippets/markers";
import type { CodeLanguage } from "@/lib/types";

const STORAGE_KEY = "dsa_code_language";
const listeners = new Set<() => void>();
let current: CodeLanguage | null = null;

const isLanguage = (value: string | null): value is CodeLanguage =>
  CODE_LANGUAGES.includes(value as CodeLanguage);

function read(): CodeLanguage {
  if (current) return current;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    current = isLanguage(saved) ? saved : "java";
  } catch {
    current = "java";
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The language the learner reads code in: remembered between visits and shared by every code view. */
export function useCodeLanguage() {
  const language = useSyncExternalStore<CodeLanguage>(subscribe, read, () => "java");

  const setLanguage = useCallback((next: CodeLanguage) => {
    current = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode: the choice lasts until the tab closes.
    }
    listeners.forEach((notify) => notify());
  }, []);

  return [language, setLanguage] as const;
}
