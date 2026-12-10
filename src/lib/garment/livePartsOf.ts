import type { GarmentDesign } from "@/types/garment";
import type { LivePart } from "@/types/live";
import type { CutGarment } from "./cutGarment";
import { panelUv } from "./panelUv";
import { pieceTrim } from "./pieceTrim";

/** Each piece of a cut garment as live cloth draws it: which streamed points are its own, its triangles, pattern places and trim. */
export function livePartsOf(design: GarmentDesign, cut: CutGarment): LivePart[] {
  return design.pieces.map(({ key, pieceId, finish }, k) => ({
    key, pieceId, finish, first: cut.first[k], count: cut.panels[k].points.length, index: Array.from(cut.panels[k].triangles), uv: panelUv(cut.panels[k]), trim: pieceTrim(design, cut, k),
  }));
}
