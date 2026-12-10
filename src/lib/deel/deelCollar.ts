import type { DeelCollar } from "@/types/deel";
import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";

const STEPS = 6;

/**
 * Stand collar (босоо зах), half, in mm: back centre on the fold at x = 0, base on y = 0, top at y = −height (DT9 p.25,
 * DT11 p.97). Length = neck ÷ 2, height at the back = neck ÷ 10 + 1 cm. The base runs straight from the middle of its length up
 * 1 cm to the front end; the top front corner is rounded 1.5 cm each way.
 */
export function deelCollar(neckCm: number): DeelCollar {
  const length = (neckCm * 10) / 2;
  const height = neckCm + DEEL_RULES.collarHeightAdd;
  const corner = DEEL_RULES.collarCorner;
  const base = [{ x: 0, y: 0 }, { x: length / 2, y: 0 }, { x: length, y: -DEEL_RULES.collarRise }];
  const round: Point[] = Array.from({ length: STEPS + 1 }, (_, i) => {
    const angle = (Math.PI / 2) * (i / STEPS);
    return { x: length - corner + corner * Math.cos(angle), y: -height + corner - corner * Math.sin(angle) };
  });
  const front = [base[2], ...round];
  return { outline: [...base, ...round, { x: 0, y: -height }], base, front };
}
