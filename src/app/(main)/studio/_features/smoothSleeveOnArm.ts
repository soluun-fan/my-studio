import type { Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";
import { clearOfArm } from "./clearOfArm";

const PASSES = 6;

/**
 * Relaxes a sleeve grid lifted over a posed arm: lifting the cap over the deltoid bunches its points where the cap
 * meets the tube, which the cloth would otherwise keep as a folded-over pleat. Each pass moves interior points
 * halfway to their neighbours' average (columns wrap at the underarm seam), then clears the arm again.
 * The sewn root row and the hem row stay put.
 */
export function smoothSleeveOnArm(rows: Vector3[][], arm: ArmRig, clearance: number): void {
  const columns = rows[0].length - 1;
  for (let pass = 0; pass < PASSES; pass++) {
    const before = rows.map((row) => row.map((point) => point.clone()));
    for (let r = 1; r < rows.length - 1; r++) {
      for (let c = 0; c < columns; c++) {
        const left = before[r][(c - 1 + columns) % columns];
        const right = before[r][c + 1];
        const average = left.clone().add(right).add(before[r - 1][c]).add(before[r + 1][c]).multiplyScalar(0.25);
        clearOfArm(rows[r][c].lerp(average, 0.5), arm, clearance);
      }
      rows[r][columns].copy(rows[r][0]);
    }
  }
}
