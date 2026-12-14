import type { GarmentDesign } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { CutGarment } from "./cutGarment";
import { shellRound } from "./shellRound";
import { shellsFor } from "./shellsFor";

/** Where every loose point of the garment starts: each piece wrapped, unstretched, round its part of the body (x, y, z in m). */
export function arrangePieces(design: GarmentDesign, cut: CutGarment, mannequin: Mannequin): Float64Array {
  const positions = new Float64Array(cut.looseCount * 3);
  const shells = shellsFor(design, mannequin);
  design.pieces.forEach(({ placement: { round, turn, at, y, across } }, k) => {
    const shell = shells[k];
    const around = 4 * shell.straight + 2 * Math.PI * shell.radius;
    // Heights are world heights for upright shells (which run down from 0) and distances down the arm for sleeves.
    const start = round === "trunk" || round === "ring" ? -y : y;
    cut.panels[k].points.forEach((point, local) => {
      shellRound(shell, (turn / (2 * Math.PI)) * around + (point.x - at.x) * across, start + point.y - at.y).toArray(positions, (cut.first[k] + local) * 3);
    });
  });
  return positions;
}
