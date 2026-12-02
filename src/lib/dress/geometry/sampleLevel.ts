import type { Point } from "@/types/pattern";

/** Points along y = level(x) from x0 to x1 (both ends included), `steps` straight pieces. */
export function sampleLevel(level: (x: number) => number, x0: number, x1: number, steps: number): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / steps;
    return { x, y: level(x) };
  });
}
