import { GRAPHS } from "./graphs";
import { LINEAR_AND_STRINGS } from "./linearAndStrings";
import { parseMarkedCode, type MarkedCode } from "./markers";
import { OPTIMIZATION } from "./optimization";
import { SEARCHING_AND_ARRAYS } from "./searchingAndArrays";
import { SORTING } from "./sorting";
import { TREES_AND_HEAPS } from "./treesAndHeaps";

const SNIPPETS: Record<string, MarkedCode> = {
  ...SORTING,
  ...SEARCHING_AND_ARRAYS,
  ...GRAPHS,
  ...TREES_AND_HEAPS,
  ...LINEAR_AND_STRINGS,
  ...OPTIMIZATION,
};

/** Code in every language plus the line each step highlights. */
export function snippetFor(id: string) {
  const marked = SNIPPETS[id];
  if (!marked) throw new Error(`Missing code snippets for "${id}"`);
  return parseMarkedCode(marked);
}
