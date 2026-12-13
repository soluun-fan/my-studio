import { polylineLength } from "@/lib/pattern/polylineLength";
import type { DeelCollar } from "@/types/deel";
import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";

const STEPS = 6;
/** Segments of the rising half of the base: under 0.2 mm from a true curve over its 9 cm, and a shape the 3D cloth settles cleanly. */
const RISE_STEPS = 4;

/** The base: straight from the back fold to the middle, then curving up `rise` to the front end (no corner at the middle). */
function baseOf(length: number, rise: number): Point[] {
  const middle = length / 2;
  const curve = Array.from({ length: RISE_STEPS }, (_, i) => {
    const t = (i + 1) / RISE_STEPS;
    return { x: middle + (length - middle) * t, y: -rise * t * t };
  });
  return [{ x: 0, y: 0 }, { x: middle, y: 0 }, ...curve];
}

/** The point `distance` mm along a polyline from its start. */
function pointAlong(points: Point[], distance: number): Point {
  let left = distance;
  for (let i = 1; i < points.length; i++) {
    const step = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    if (left <= step) {
      const t = step ? left / step : 0;
      return { x: points[i - 1].x + (points[i].x - points[i - 1].x) * t, y: points[i - 1].y + (points[i].y - points[i - 1].y) * t };
    }
    left -= step;
  }
  return points.at(-1)!;
}

/**
 * Stand collar (босоо зах), half, in mm: back centre on the fold at x = 0, base on y = 0, top at y = −height (DT9 p.25,
 * DT11 p.97). Height at the back = neck ÷ 10 + 1 cm; the base rises 1 cm from the middle of its length to the front end, drawn
 * as a curve that leaves the straight half without a corner; the top front corner is rounded 1.5 cm each way.
 * Length: the books give neck ÷ 2; here the base is made exactly as long as the neckline's sewing line (back + front, `seam`),
 * which for the books' neck template is within a few mm of neck ÷ 2, so the collar sews on without easing. The shoulder notch
 * sits the back neck's length along the base.
 */
export function deelCollar(neckCm: number, seam: { back: number; front: number }): DeelCollar {
  const target = seam.back + seam.front;
  const rise = DEEL_RULES.collarRise;
  // The curved base is a little longer than its width: shorten the width until the base is the neckline's length.
  let length = target;
  for (let i = 0; i < 3; i++) length -= polylineLength(baseOf(length, rise)) - target;
  const base = baseOf(length, rise);
  const height = neckCm + DEEL_RULES.collarHeightAdd;
  const corner = DEEL_RULES.collarCorner;
  const round: Point[] = Array.from({ length: STEPS + 1 }, (_, i) => {
    const angle = (Math.PI / 2) * (i / STEPS);
    return { x: length - corner + corner * Math.cos(angle), y: -height + corner - corner * Math.sin(angle) };
  });
  const front = [base.at(-1)!, ...round];
  return {
    outline: [...base, ...round, { x: 0, y: -height }],
    base,
    front,
    shoulderNotch: pointAlong(base, seam.back),
    textbookLength: (neckCm * 10) / 2,
  };
}
