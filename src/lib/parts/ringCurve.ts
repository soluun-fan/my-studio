import { Vector3 } from "three";

/** A closed curve in space walked by share (0 … 1): `at` its point, `out` the way out from its middle there, square to `axis`. */
export type RingCurve = { at: (share: number) => Vector3; out: (share: number) => Vector3; length: number };

/** The curve through a ring's points (each with its share, any order), with `axis` the way a part hangs from it. */
export function ringCurve(points: { share: number; at: Vector3 }[], axis: Vector3): RingCurve {
  const sorted = points.slice().sort((a, b) => a.share - b.share);
  const middle = sorted.reduce((sum, { at }) => sum.add(at), new Vector3()).divideScalar(sorted.length);
  const length = sorted.reduce((sum, { at }, k) => sum + at.distanceTo(sorted[(k + 1) % sorted.length].at), 0);
  // Once round and a point over at each end, so every share lies between two.
  const last = sorted.at(-1)!, round = [{ ...last, share: last.share - 1 }, ...sorted, { ...sorted[0], share: sorted[0].share + 1 }];
  const at = (share: number) => {
    const wanted = ((share % 1) + 1) % 1;
    let low = 0, high = round.length - 1;
    while (high - low > 1) { const between = (low + high) >> 1; if (round[between].share <= wanted) low = between; else high = between; }
    const span = round[high].share - round[low].share;
    return round[low].at.clone().lerp(round[high].at, span < 1e-9 ? 0 : (wanted - round[low].share) / span);
  };
  return {
    at, length,
    out: (share) => { const away = at(share).sub(middle); return away.addScaledVector(axis, -away.dot(axis)).normalize(); },
  };
}
