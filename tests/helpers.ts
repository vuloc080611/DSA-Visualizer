/** Small seeded generator, so a failing case can be reproduced. */
export function seeded(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const list = (length: number, min: number, max: number) => Array.from({ length }, () => int(min, max));
  return { int, list };
}

/** Every subset of the list. */
export function subsets<T>(items: T[]): T[][] {
  return Array.from({ length: 2 ** items.length }, (_, mask) => items.filter((_, i) => mask & (1 << i)));
}
