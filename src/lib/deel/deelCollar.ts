import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";

const STEPS = 8;

/**
 * Stand collar (босоо зах), half, in mm: back centre on the fold at x = 0, base on y = 0, top at y = −height
 * (OYU 9:22–10:56). Length = half the neck; from the third of the base nearest the front, the base curves up 1 cm to the
 * front end; the top front corner is taken in 1 cm. VERIFY(OYU 9:47–10:06). The rounded front corner is not drawn yet.
 * TODO(pattern-maker).
 */
export function deelCollar(neckCm: number): Point[] {
  const length = (neckCm * 10) / 2;
  const height = DEEL_RULES.collarHeight;
  const third = { x: (length * 2) / 3, y: 0 };
  const front = { x: length, y: -DEEL_RULES.collarRise };
  const control = { x: (third.x + front.x) / 2, y: 0 };
  const base = Array.from({ length: STEPS + 1 }, (_, i) => {
    const s = i / STEPS;
    const a = (1 - s) * (1 - s);
    const m = 2 * (1 - s) * s;
    const z = s * s;
    return { x: a * third.x + m * control.x + z * front.x, y: a * third.y + m * control.y + z * front.y };
  });
  return [{ x: 0, y: 0 }, ...base, { x: length - DEEL_RULES.collarTopIn, y: -height }, { x: 0, y: -height }];
}
