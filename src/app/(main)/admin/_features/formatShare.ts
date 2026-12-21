/** `part` of `whole` as a whole percent ("42%"); a dash when there is nothing to divide. */
export function formatShare(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—";
}
