import { PlaygroundInputConfig, PlaygroundMode, SavedPlaygroundSnippet } from "./types";

const DRAFT_STORAGE_KEY = "dsa_pg_draft_v2";
const SNIPPETS_STORAGE_KEY = "dsa_pg_snippets_v1";

export interface PlaygroundDraftState {
  mode: PlaygroundMode;
  presetId: string;
  code: string;
  input: PlaygroundInputConfig;
}

export function savePlaygroundDraft(draft: PlaygroundDraftState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadPlaygroundDraft(): PlaygroundDraftState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.code === "string" && parsed.mode) {
      return parsed as PlaygroundDraftState;
    }
    return null;
  } catch {
    return null;
  }
}

export function getSavedSnippets(): SavedPlaygroundSnippet[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SNIPPETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSnippetToLibrary(snippet: Omit<SavedPlaygroundSnippet, "id" | "updatedAt"> & { id?: string }): SavedPlaygroundSnippet[] {
  const existing = getSavedSnippets();
  const id = snippet.id || `snip-${Date.now()}`;
  const nextItem: SavedPlaygroundSnippet = {
    id,
    title: snippet.title.trim() || "Thuật toán chưa đặt tên",
    mode: snippet.mode,
    code: snippet.code,
    updatedAt: new Date().toLocaleString("vi-VN"),
  };
  const filtered = existing.filter((s) => s.id !== id);
  const updated = [nextItem, ...filtered].slice(0, 30);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }
  return updated;
}

export function deleteSnippetFromLibrary(id: string): SavedPlaygroundSnippet[] {
  const updated = getSavedSnippets().filter((s) => s.id !== id);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }
  return updated;
}

const SHARED_MODES: readonly PlaygroundMode[] = ["array", "grid", "graph", "tree", "linear"];
const MAX_SHARED_CODE = 20_000;
const MAX_SHARED_ITEMS = 50;

/** A link is outside input: keep only fields of the right type and a sensible size. */
function parseSharedPayload(raw: unknown) {
  if (!raw || typeof raw !== "object") return null;
  const { mode, code, array, target } = raw as Record<string, unknown>;
  if (typeof code !== "string" || code.length > MAX_SHARED_CODE) return null;
  if (!SHARED_MODES.includes(mode as PlaygroundMode)) return null;

  const isNumberList =
    Array.isArray(array) &&
    array.length <= MAX_SHARED_ITEMS &&
    array.every((n) => typeof n === "number" && Number.isFinite(n));
  return {
    mode: mode as PlaygroundMode,
    code,
    array: isNumberList ? (array as number[]) : undefined,
    target: typeof target === "number" && Number.isFinite(target) ? target : undefined,
  };
}

export function encodePlaygroundShareHash(payload: {
  mode: PlaygroundMode;
  code: string;
  array?: number[];
  target?: number;
}): string {
  try {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return `share=${btoa(binary)}`;
  } catch {
    return "";
  }
}

export function decodePlaygroundShareHash(hash: string): {
  mode: PlaygroundMode;
  code: string;
  array?: number[];
  target?: number;
} | null {
  try {
    const clean = hash.startsWith("#") ? hash.slice(1) : hash;
    if (!clean.startsWith("share=")) return null;
    const base64 = clean.slice("share=".length);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return parseSharedPayload(JSON.parse(json));
  } catch {
    return null;
  }
}
