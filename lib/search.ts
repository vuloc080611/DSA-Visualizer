import { Algorithm, AlgorithmCategory } from "@/lib/types";

/** Vietnamese category names, so "do thi" finds graph algorithms even when a card only says "graph". */
const CATEGORY_KEYWORDS: Record<AlgorithmCategory, string> = {
  sorting: "sắp xếp",
  searching: "tìm kiếm",
  graph: "đồ thị",
  array: "mảng cửa sổ trượt hai con trỏ",
  tree: "cây nhị phân",
  pathfinding: "tìm đường mê cung",
  "linked-list": "danh sách liên kết",
  "stack-queue": "ngăn xếp hàng đợi",
  dp: "quy hoạch động",
  backtracking: "quay lui",
  string: "chuỗi xâu",
  "hash-table": "bảng băm",
  heap: "đống hàng đợi ưu tiên",
  greedy: "tham lam",
};

/** Lowercase, strip Vietnamese diacritics (including đ) and collapse punctuation to single spaces. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9*]+/g, " ")
    .trim();
}

type SearchableAlgorithm = Pick<Algorithm, "id" | "name" | "shortDescription" | "category">;

/** Lower is better; null means no match. */
function rankMatch(alg: SearchableAlgorithm, query: string): number | null {
  const name = normalizeSearchText(`${alg.name} ${alg.id}`);
  const compactQuery = query.replace(/ /g, "");

  if (name.startsWith(query)) return 0;
  if (name.includes(query)) return 1;
  // "quicksort", "linkedlist": written as one word
  if (compactQuery.length >= 3 && name.replace(/ /g, "").includes(compactQuery)) return 2;

  const category = normalizeSearchText(`${alg.category} ${CATEGORY_KEYWORDS[alg.category]}`);
  if (category.includes(query)) return 3;

  const words = `${name} ${category} ${normalizeSearchText(alg.shortDescription)}`.split(" ");
  const everyTokenStartsAWord = query
    .split(" ")
    .every((token) => words.some((word) => word.startsWith(token)));
  return everyTokenStartsAWord ? 4 : null;
}

/** Diacritic-insensitive search. An empty query returns the list unchanged. */
export function searchAlgorithms<T extends SearchableAlgorithm>(algorithms: T[], rawQuery: string): T[] {
  const query = normalizeSearchText(rawQuery);
  if (!query) return rawQuery.trim() ? [] : algorithms;

  return algorithms
    .map((alg, index) => ({ alg, index, rank: rankMatch(alg, query) }))
    .filter((entry): entry is { alg: T; index: number; rank: number } => entry.rank !== null)
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map((entry) => entry.alg);
}
