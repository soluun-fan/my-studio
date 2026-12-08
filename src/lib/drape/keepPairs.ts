/** Drops from a list of pairs those `isStale` names, closing the gaps, and returns how many numbers are left. */
export function keepPairs(pairs: Int32Array, count: number, isStale: (one: number, other: number) => boolean): number {
  let kept = 0;
  for (let pair = 0; pair < count; pair += 2) {
    const one = pairs[pair], other = pairs[pair + 1];
    if (isStale(one, other)) continue;
    pairs[kept++] = one; pairs[kept++] = other;
  }
  return kept;
}
