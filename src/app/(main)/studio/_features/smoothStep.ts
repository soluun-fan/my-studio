/** 0 below 0, 1 above 1, and an S-curve between: motion that starts and ends gently. */
export function smoothStep(value: number): number {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}
