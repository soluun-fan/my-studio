import type { GarmentDesign } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { CutGarment } from "./cutGarment";
import { shellRound } from "./shellRound";
import { shellsFor } from "./shellsFor";

/** Where every loose point of the garment starts: each piece wrapped, unstretched, round its part of the body (x, y, z in m). */
export function arrangePieces(design: GarmentDesign, cut: CutGarment, mannequin: Mannequin): Float64Array {
  const positions = new Float64Array(cut.looseCount * 3);
  const shells = shellsFor(design, mannequin);
  design.pieces.forEach(({ placement: { round, turn, at, y, across, isCrosswise } }, k) => {
    const shell = shells[k];
    const around = 4 * shell.straight + 2 * Math.PI * shell.radius;
    // Heights are world heights for upright shells (which run down from 0) and distances down the arm for sleeves.
    const start = round === "trunk" || round === "ring" ? -y : y;
    cut.panels[k].points.forEach((point, local) => {
      const [round, down] = isCrosswise ? [point.y - at.y, point.x - at.x] : [point.x - at.x, point.y - at.y];
      shellRound(shell, (turn / (2 * Math.PI)) * around + round * across, start + down).toArray(positions, (cut.first[k] + local) * 3);
    });
  });
  return positions;
}
