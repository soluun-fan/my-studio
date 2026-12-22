import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";

/** Points round the loop's outline: enough for its two rounded ends to read round. */
const OUTLINE_POINTS = 16;

/**
 * A knot button's loop (шилбэ): a cord of `radius` (m) folded into a long narrow loop `length` long and `width` wide (local m: x along
 * it from 0, y across it, z out of the cloth), its two strands meeting at x = 0 where it is sewn into the edge.
 */
export function loopCordGeometry(length: number, width: number, radius: number): TubeGeometry {
  const half = width / 2, points: Vector3[] = [];
  for (let k = 0; k < OUTLINE_POINTS; k++) {
    const turn = (k / OUTLINE_POINTS) * 2 * Math.PI;
    // A stadium: straight sides, the far end round, the sewn end pinched to a point.
    const along = (1 - Math.cos(turn)) / 2, pinch = Math.min(1, along * 4);
    points.push(new Vector3(along * length, Math.sin(turn) * half * pinch, radius * (0.6 + 0.4 * along)));
  }
  return new TubeGeometry(new CatmullRomCurve3(points, true), OUTLINE_POINTS * 3, radius, 6, true);
}
