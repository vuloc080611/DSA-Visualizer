export const MIN_ITEMS = 3;
export const MAX_ITEMS = 20;

/** Counting sort allocates one counter per value, so it needs small non-negative integers. */
const valueRange = (algorithmId: string) =>
  algorithmId === "counting-sort" ? { min: 0, max: 99 } : { min: -999, max: 999 };

/** Returns a message to show the learner, or null when the list can be visualized. */
export function checkArrayInput(numbers: number[], algorithmId: string): string | null {
  if (numbers.length < MIN_ITEMS || numbers.length > MAX_ITEMS) {
    return `Cần từ ${MIN_ITEMS} đến ${MAX_ITEMS} số để hiển thị rõ.`;
  }
  const { min, max } = valueRange(algorithmId);
  if (!numbers.every((n) => Number.isInteger(n) && n >= min && n <= max)) {
    return `Mỗi số phải là số nguyên từ ${min} đến ${max}.`;
  }
  return null;
}
