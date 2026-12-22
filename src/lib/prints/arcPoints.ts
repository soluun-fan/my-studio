/** Points along a circle's arc round (cx, cy) of radius r, from angle `from` to `to` (radians, counter-clockwise when to > from), ends included. */
export function arcPoints(cx: number, cy: number, r: number, from: number, to: number, steps = 24): { x: number; y: number }[] {
  return Array.from({ length: steps + 1 }, (_, k) => {
    const angle = from + ((to - from) * k) / steps;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });
}
