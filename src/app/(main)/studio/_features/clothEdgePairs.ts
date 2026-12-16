/** The pieces' edges on the cloth, as pairs of point ids: every outline edge, and those of them that are sewn to another piece. */
export type ClothEdgePairs = { outline: number[]; seams: number[] };

const keyOf = (a: number, b: number) => (a < b ? `${a} ${b}` : `${b} ${a}`);

/**
 * A piece's outline is the edges of only one of its triangles; its seams are the outline edges that are not free (`freeEdges`, pairs
 * of points sewn to nothing: hems, necklines, cut edges). Darts sewn shut count as seams.
 */
export function clothEdgePairs(index: ArrayLike<number>, freeEdges: ArrayLike<number>): ClothEdgePairs {
  const uses = new Map<string, [number, number, number]>();
  for (let t = 0; t + 2 < index.length; t += 3) {
    for (const [a, b] of [[index[t], index[t + 1]], [index[t + 1], index[t + 2]], [index[t + 2], index[t]]]) {
      const key = keyOf(a, b), seen = uses.get(key);
      uses.set(key, seen ? [seen[0], seen[1], seen[2] + 1] : [a, b, 1]);
    }
  }
  const free = new Set<string>();
  for (let e = 0; e + 1 < freeEdges.length; e += 2) free.add(keyOf(freeEdges[e], freeEdges[e + 1]));
  const outline: number[] = [], seams: number[] = [];
  for (const [key, [a, b, count]] of uses) {
    if (count !== 1) continue;
    outline.push(a, b);
    if (!free.has(key)) seams.push(a, b);
  }
  return { outline, seams };
}
