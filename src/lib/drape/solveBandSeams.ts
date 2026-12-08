import type { DrapeState } from "@/types/drape";
import { pullThreads } from "./pullThreads";
import { solveStayLengths } from "./solveStayLengths";

/** Sewing and a stay share particles; alternating their constraints keeps the sewing pull from stretching the stay. */
export function solveBandSeams(state: DrapeState, dt: number) {
  if (!state.stays) return;
  for (let sweep = 0; sweep < 128; sweep++) {
    const error = solveStayLengths(state.positions, state.inverseMass, state.stays);
    if (state.threads) pullThreads(state.positions, state.inverseMass, state.threads, state.elapsed + dt);
    if (state.stitches) pullThreads(state.positions, state.inverseMass, state.stitches, state.elapsed + dt);
    if (sweep > 0 && error < 0.002) break;
  }
}
