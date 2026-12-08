import type { SelfContact } from "@/types/contact";
import { CellGrid } from "./CellGrid";

/** Width (m) of the grids' cells. Measured: 0.04 takes less time than 0.02 or 0.03. */
const CELL = 0.04;

/** Empty lists of the parts of the cloth near each other, with the grids that find them, for `count` particles. */
export function nearLists(count: number, edgeCount: number, triangleCount: number): SelfContact["near"] {
  return {
    points: new Int32Array(1024), pointCount: 0, edges: new Int32Array(1024), edgeCount: 0,
    // No particle has been looked up yet: all are infinitely far from where they were.
    builtAt: new Float64Array(count * 3).fill(Infinity), moved: new Uint8Array(count),
    pointGrid: new CellGrid(count, CELL), triangleGrid: new CellGrid(triangleCount, CELL), edgeGrid: new CellGrid(edgeCount, CELL),
  };
}
