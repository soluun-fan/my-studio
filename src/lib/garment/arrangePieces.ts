import type { GarmentDesign } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { CutGarment } from "./cutGarment";
import { shellRound } from "./shellRound";
import { shellsFor } from "./shellsFor";

/** The middle of the box round these points. */
const middleOf = (points: number[][]) => [0, 1].map((axis) => { const values = points.map((point) => point[axis]); return (Math.min(...values) + Math.max(...values)) / 2; });

/** Where every loose point of the garment starts: each piece wrapped, unstretched, round its part of the body (x, y, z in m). */
export function arrangePieces(design: GarmentDesign, cut: CutGarment, mannequin: Mannequin): Float64Array {
  const positions = new Float64Array(cut.looseCount * 3);
  const shells = shellsFor(design, mannequin);
  design.pieces.forEach(({ placement: { round, turn, at, y, across, isCrosswise, spin } }, k) => {
    const shell = shells[k];
    const around = 4 * shell.straight + 2 * Math.PI * shell.radius;
    // Heights are world heights for upright shells (which run down from 0) and distances down the arm for sleeves.
    const start = round === "trunk" || round === "ring" ? -y : y;
    const flat = cut.panels[k].points.map((point) => (isCrosswise ? [point.y - at.y, point.x - at.x] : [point.x - at.x, point.y - at.y]));
    // Spun by hand (D9): turned in its own plane about its middle.
    const middle = spin ? middleOf(flat) : [0, 0], [cos, sin] = [Math.cos(spin ?? 0), Math.sin(spin ?? 0)];
    cut.panels[k].points.forEach((_, local) => {
      const [flatRound, flatDown] = flat[local], [r, d] = [flatRound - middle[0], flatDown - middle[1]];
      const [round, down] = spin ? [middle[0] + r * cos - d * sin, middle[1] + r * sin + d * cos] : [flatRound, flatDown];
      shellRound(shell, (turn / (2 * Math.PI)) * around + round * across * (shell.stretch ?? 1), start + down).toArray(positions, (cut.first[k] + local) * 3);
    });
  });
  return positions;
}
