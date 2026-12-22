import type { DrapedPart } from "@/types/drape";
import { sewBoundaryLoop } from "./sewBoundaryLoop";

const nearestOn = (part: DrapedPart, loop: number[], target: number) => {
  let best = 0, distance = Infinity;
  loop.forEach((v, k) => {
    const d = (part.position[v * 3] - part.position[target * 3]) ** 2 + (part.position[v * 3 + 1] - part.position[target * 3 + 1]) ** 2 + (part.position[v * 3 + 2] - part.position[target * 3 + 2]) ** 2;
    if (d < distance) { distance = d; best = k; }
  });
  return best;
};

/**
 * The outer front's opening edge (энгэрийн ирмэг), the edge the piping goes round: along the piece's border from the neck at the
 * centre (`neckCentre`) down and across to where the opening meets the side seam (`sideTop`), the way that does not pass the hem.
 */
export function sewOpeningEdge(part: DrapedPart, neckCentre: number, sideTop: number): number[] {
  const loop = sewBoundaryLoop(part.index);
  const from = nearestOn(part, loop, neckCentre), to = nearestOn(part, loop, sideTop);
  const walk = (step: 1 | -1) => {
    const run: number[] = [];
    for (let k = from; ; k = (k + step + loop.length) % loop.length) {
      run.push(loop[k]);
      if (k === to || run.length > loop.length) return run;
    }
  };
  const lowest = (run: number[]) => Math.min(...run.map((v) => part.position[v * 3 + 1]));
  const forward = walk(1), back = walk(-1);
  return lowest(forward) > lowest(back) ? forward : back;
}
