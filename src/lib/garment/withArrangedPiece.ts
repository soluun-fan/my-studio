import type { Arrangement, ArrangementPointId } from "@/types/arrangement";

/** The same point on the body's other side, or the point itself on the middle (front, back, neck). */
const mirrorOf = (point: ArrangementPointId): ArrangementPointId => point
  .replace(/\.left\.|\.right\./, (side) => (side === ".left." ? ".right." : ".left."))
  .replace(/^arm(Left|Right)/, (arm) => (arm === "armLeft" ? "armRight" : "armLeft")) as ArrangementPointId;
/** The body's right holds the second of a pair: a right sleeve or leg, or a drawn piece's mirrored cut (`<id>-pair`). */
const isRightOne = (key: string) => /Right$|-pair$/.test(key);
const isOnRight = (point: ArrangementPointId) => /^armRight|\.right\./.test(point);

/**
 * A piece put on an arrangement point (C6, as CLO does): `keys` are its cut pieces. One cut goes on the point. Of a pair, the cut for
 * that side goes on the point and the other on the mirrored point; on a point in the middle only the first cut moves.
 */
export function withArrangedPiece(arrangement: Arrangement | undefined, keys: readonly string[], point: ArrangementPointId): Arrangement {
  const placed = { ...arrangement };
  if (keys.length !== 2) {
    if (keys[0]) placed[keys[0]] = point;
    return placed;
  }
  const [first, second] = isRightOne(keys[0]) ? [keys[1], keys[0]] : [keys[0], keys[1]];
  const mirror = mirrorOf(point);
  if (mirror === point) return { ...placed, [first]: point };
  return isOnRight(point) ? { ...placed, [second]: point, [first]: mirror } : { ...placed, [first]: point, [second]: mirror };
}
