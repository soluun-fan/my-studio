import type { DrapedPart } from "@/types/drape";
import type { DrapedThread } from "@/types/drapedThread";

/**
 * Where a seam's threads (C3) run at this point of the separate-pieces view (`progress`, 0 sewn, 1 laid apart), six numbers per
 * thread: its two ends, each where its piece is drawn then (the draped point eased to the flat one, the piece moved by its offset,
 * as `ExplodablePart` moves it). Sewn, both ends of a thread are the same welded point.
 */
export function seamThreadEnds(parts: DrapedPart[], threads: DrapedThread[], progress: number, into: Float32Array): Float32Array {
  const end = ([part, point]: DrapedThread["a"], at: number) => {
    const { position, flat, offset } = parts[part];
    for (let axis = 0; axis < 3; axis++) {
      const sewn = position[point * 3 + axis];
      into[at + axis] = sewn + (flat[point * 3 + axis] - sewn + offset[axis]) * progress;
    }
  };
  threads.forEach(({ a, b }, k) => { end(a, k * 6); end(b, k * 6 + 3); });
  return into;
}
