import type { Point } from "@/types/pattern";

/** How far (mm) front and back each stand off the middle when the folded cloth is shown as a garment, and over what
 * distance from a seam or fold (mm) it gets there. */
const STAND_OFF = 95;
const ROUND = 120;
/** Round the neck the cloth stays close in (mm from A): full depth only from the chest outwards. */
const NECK = { from: 35, to: 260 };

const segmentDistance = (px: number, py: number, a: Point, b: Point) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - a.x - t * dx, py - a.y - t * dy);
};

/**
 * Display depth at pattern point (|u|, |v|): zero on the shoulder fold and on the sewn seams, where front and back
 * meet, rounding up (a quarter sine, so seams pinch at an angle rather than stand as walls) to a plateau inside, so the sleeves read as tubes and the body as an open-hemmed shell; it
 * tapers in round the neck so the neckline (and the collar on it) sits close, as on a person.
 * A presentation shape, not a body or a drape: the source gives no 3D, and none is claimed.
 */
export function displayDepth(x: number, h: number, seam: Point[]): number {
  let near = h;
  for (let i = 1; i < seam.length; i++) near = Math.min(near, segmentDistance(x, h, seam[i - 1], seam[i]));
  const t = Math.min(1, Math.max(0, near) / ROUND);
  const k = Math.min(1, Math.max(0, (Math.hypot(x, h) - NECK.from) / (NECK.to - NECK.from)));
  const neck = 0.5 + 0.5 * k * k * (3 - 2 * k);
  return STAND_OFF * Math.sin((Math.PI / 2) * t) * neck;
}
