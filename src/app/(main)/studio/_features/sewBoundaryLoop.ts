/** The longest closed run of a mesh's open edges (edges of one triangle only), as vertex ids in order round the piece. */
export function sewBoundaryLoop(index: ArrayLike<number>): number[] {
  const count = new Map<string, number>();
  const key = (a: number, b: number) => (a < b ? `${a}_${b}` : `${b}_${a}`);
  for (let t = 0; t < index.length; t += 3) {
    for (const [a, b] of [[index[t], index[t + 1]], [index[t + 1], index[t + 2]], [index[t + 2], index[t]]]) count.set(key(a, b), (count.get(key(a, b)) ?? 0) + 1);
  }
  const next = new Map<number, number[]>();
  for (const [edge, uses] of count) {
    if (uses !== 1) continue;
    const [a, b] = edge.split("_").map(Number);
    next.set(a, [...(next.get(a) ?? []), b]);
    next.set(b, [...(next.get(b) ?? []), a]);
  }
  const seen = new Set<number>();
  let longest: number[] = [];
  for (const start of next.keys()) {
    if (seen.has(start)) continue;
    const loop = [start];
    seen.add(start);
    let current = start;
    for (;;) {
      const step = (next.get(current) ?? []).find((n) => !seen.has(n));
      if (step === undefined) break;
      loop.push(step);
      seen.add(step);
      current = step;
    }
    if (loop.length > longest.length) longest = loop;
  }
  return longest;
}
