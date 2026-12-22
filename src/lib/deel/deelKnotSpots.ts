import type { GarmentSpec, Point } from "@/types/pattern";
import { deelQuarter } from "@/lib/garment/deelQuarter";
import { DEEL_KNOT_DISPLAY } from "./deelKnotDisplay";
import { deelInputOf } from "./deelInputOf";
import { draftDeel } from "./draftDeel";

/** One knot on the outer front's opening (m, the piece's own layout: x > 0 the wearer's left, y down), and where its loop reaches. */
export type DeelKnotSpot = { name: "collar" | "shoulder" | "underarm" | "side"; at: Point; loopTo: Point };

const mirrored = ({ x, y }: Point): Point => ({ x: x === 0 ? 0 : -x, y });
/** The point this far (m) along a line from its start. */
const along = (line: Point[], metres: number): Point => {
  let left = metres;
  for (let k = 1; k < line.length; k++) {
    const a = line[k - 1], b = line[k], step = Math.hypot(b.x - a.x, b.y - a.y);
    if (step >= left && step > 0) return { x: a.x + ((b.x - a.x) * left) / step, y: a.y + ((b.y - a.y) * left) / step };
    left -= step;
  }
  return line[line.length - 1];
};

/**
 * The deel's knot buttons for the 3D display (D-74 places are not in the books: `DEEL_KNOT_DISPLAY`): at the collar, a row of three
 * with long loops (шилбэ) at З1 where the opening turns down, at the underarm C2, then down the right side seam. None when a photo showed none (`deelButtons`).
 * The loops reach from the opening's edge onto the outer front: across towards the wearer's left, in from the side seam.
 */
export function deelKnotSpots(spec: GarmentSpec): DeelKnotSpot[] {
  if (spec.kind !== "deel" || spec.style.deelButtons === "none") return [];
  const q = deelQuarter(draftDeel(deelInputOf(spec)), 0), { belowNeckM, belowUnderarmM, sideDownM, loopLengthM, shoulderLoops } = DEEL_KNOT_DISPLAY;
  const F = q.engerCentre[0], Z1 = q.button[0], side = q.side;
  // On the quarter (x ≥ 0); the opening is on the wearer's right, so each spot is mirrored. Its loop lies across towards the wearer's
  // left (+x), onto the outer front: at the neck the opening runs down the centre, lower it runs out to C2 and down the side.
  const spot = (name: DeelKnotSpot["name"], { x, y }: Point, reach: number = loopLengthM): DeelKnotSpot => ({ name, at: mirrored({ x, y }), loopTo: { x: -x + reach, y } });
  // At the shoulder, the long шилбэ: a row of knots one above another, each with a long loop (centred on З1).
  const shoulder = Array.from({ length: shoulderLoops.count }, (_, k) => spot("shoulder", { x: Z1.x, y: Z1.y + (k - (shoulderLoops.count - 1) / 2) * shoulderLoops.apartM }, shoulderLoops.lengthM));
  return [
    spot("collar", { x: F.x, y: F.y + belowNeckM }),
    ...shoulder,
    spot("underarm", along(side, belowUnderarmM)),
    ...sideDownM.map((down) => spot("side", along(side, down))),
  ];
}
