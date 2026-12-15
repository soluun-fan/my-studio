import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";
import { shiftTowards } from "./shiftTowards";

/**
 * The neckline's sewing line on the quarter block (mm): the template's cut line moved `neckSewnIn` (1 cm) away from the neck
 * hole, into the cloth (DT9 p.30–31; docs/drafting/deel.md §3). Back from the centre to the shoulder fold, front from the fold
 * to the centre line, as `deelNeck` draws them. The collar is drafted to this line's length.
 */
export function deelNeckSeam(back: Point[], front: Point[]): { back: Point[]; front: Point[] } {
  const holeCentre = { x: 0, y: (back[0].y + front.at(-1)!.y) / 2 };
  const [backSeam, frontSeam] = [back, front].map((curve) => shiftTowards(curve, holeCentre, -DEEL_RULES.neckSewnIn));
  // Ends stay on the folds: the centre line (x = 0) and the shoulder fold (y = 0).
  backSeam[0] = { x: 0, y: backSeam[0].y };
  backSeam[backSeam.length - 1] = { x: backSeam.at(-1)!.x, y: 0 };
  frontSeam[0] = { x: frontSeam[0].x, y: 0 };
  frontSeam[frontSeam.length - 1] = { x: 0, y: frontSeam.at(-1)!.y };
  return { back: backSeam, front: frontSeam };
}
