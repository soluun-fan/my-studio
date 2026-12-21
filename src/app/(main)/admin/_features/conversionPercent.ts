/** `part` as a whole percentage of `whole`, or null when there is nothing to compare with. */
export function conversionPercent(part: number, whole: number): number | null {
  if (whole <= 0) return null;
  return Math.round((part / whole) * 100);
}
