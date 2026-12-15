/**
 * How many separate patches the cells marked `true` form (4-neighbour flood fill on a `width`-wide grid), counting only patches of
 * at least `minCells`, so speckle is not counted. A print breaks into many patches; a trim (neckband, two sleeves) into a few.
 */
export function patchCount(marked: Uint8Array, width: number, minCells: number): number {
  const seen = new Uint8Array(marked.length);
  const stack: number[] = [];
  let patches = 0;
  for (let start = 0; start < marked.length; start++) {
    if (!marked[start] || seen[start]) continue;
    let cells = 0;
    seen[start] = 1;
    stack.push(start);
    while (stack.length) {
      const at = stack.pop()!;
      cells++;
      const x = at % width;
      for (const next of [x > 0 ? at - 1 : -1, x < width - 1 ? at + 1 : -1, at - width, at + width]) {
        if (next < 0 || next >= marked.length || !marked[next] || seen[next]) continue;
        seen[next] = 1;
        stack.push(next);
      }
    }
    if (cells >= minCells) patches++;
  }
  return patches;
}
