import type { Vector3 } from "three";

/** The hairline: its height (m) above the eyes at each angle (degrees) from straight ahead: forehead, temple, above and behind the ear, nape. */
const HAIRLINE = [[0, 0.063], [30, 0.059], [50, 0.044], [68, 0.017], [80, 0.009], [92, 0.012], [104, -0.006], [116, -0.034], [134, -0.054], [180, -0.064]];

/** The hairline as one smooth curve through its places (Catmull–Rom). */
function hairlineAt(degrees: number): number {
  const k = Math.max(1, HAIRLINE.findIndex(([angle]) => angle >= degrees)), place = (i: number) => HAIRLINE[Math.abs(i)] ?? HAIRLINE[HAIRLINE.length - 2];
  const [from, low] = place(k - 1), [to, high] = place(k), span = to - from, t = (degrees - from) / span;
  const slope = (i: number) => (i === 0 || i === HAIRLINE.length - 1 ? 0 : ((place(i + 1)[1] - place(i - 1)[1]) / (place(i + 1)[0] - place(i - 1)[0])) * span);
  return (1 + 2 * t) * (1 - t) ** 2 * low + t * (1 - t) ** 2 * slope(k - 1) + t * t * (3 - 2 * t) * high + t * t * (t - 1) * slope(k);
}

/** How far (m) a place on the head lies above the hairline, negative below it. `eyeY`: the height of the eyes. `middleZ`: where the skull's middle is, from back to front. */
export function aboveHairline(at: Vector3, eyeY: number, middleZ: number): number {
  return at.y - eyeY - hairlineAt((Math.abs(Math.atan2(at.x, at.z - middleZ)) * 180) / Math.PI);
}
