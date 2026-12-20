/** How much a plain sleeve narrows from the bicep to its hem, by its length (cm): a short one a little, a long one to the wrist. */
export function plainSleeveTaper(length: number): number {
  return length <= 30 ? 0.88 : Math.max(0.5, 0.88 - (length - 30) * 0.012);
}
