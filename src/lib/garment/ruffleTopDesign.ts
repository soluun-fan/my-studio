import { polylineLength } from "@/lib/pattern/polylineLength";
import { girthAt } from "@/lib/body/girthAt";
import type { GarmentDesign } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { bandPiece } from "./bandPiece";
import { ruffleBodices } from "./ruffleBodices";
import { ruffleSleeves } from "./ruffleSleeves";
import { ruffleStrip } from "./ruffleStrip";

/** Stage 3 construction study: four darts, two sleeves, a stayed neckline and a separately cut 2:1 ruffle. */
export function ruffleTopDesign(spec: GarmentSpec, mannequin: Mannequin): GarmentDesign {
  const bodice = ruffleBodices(spec, mannequin);
  const sleeves = ruffleSleeves(mannequin, bodice.armhole);
  const pieces = [...bodice.pieces, ...sleeves.pieces];
  const order = [
    { piece: "front", edge: "neck", isAgainst: false },
    { piece: "sleeveLeft", edge: "top", isAgainst: true },
    { piece: "back", edge: "neck", isAgainst: false },
    { piece: "sleeveRight", edge: "top", isAgainst: false },
  ].map((edge) => ({ ...edge, length: polylineLength(pieces.find((piece) => piece.key === edge.piece)!.edges.find((part) => part.name === edge.edge)!.points) }));
  const length = girthAt(mannequin.surface.positions, mannequin.surface.triangles, bodice.topY) + 2 * Math.PI * 0.005;
  const bandHeight = 0.015;
  const band = bandPiece({ id: "waistband", length, height: bandHeight, y: bodice.topY }, order);
  band.piece.stay = { stiffness: 50000, stretchLimit: 1.02 };
  band.piece.placement.turn = -Math.PI / 2;
  band.piece.placement.across = 1;
  const upper = band.piece.edges.find((edge) => edge.name === "top")!;
  upper.points.reverse();
  upper.isBackwards = true;
  const ruffle = ruffleStrip(length * 2, 0.15, bodice.topY + bandHeight);
  const baseKeys = [...pieces.map((piece) => piece.key), band.piece.key];
  return {
    pieces: [...pieces, band.piece, ruffle],
    seams: [
      { a: ["front", "sideLeft"], b: ["back", "sideLeft"] },
      { a: ["front", "sideRight"], b: ["back", "sideRight"] },
      ...sleeves.seams, ...band.seams,
      { a: ["ruffle", "start"], b: ["ruffle", "end"] },
      { a: ["ruffle", "top"], b: [band.piece.key, "top"] },
    ],
    underarmY: bodice.underarmY,
    sewing: [{ pieces: baseKeys, seconds: 0.8 }, { pieces: [...baseKeys, "ruffle"], seconds: 1 }],
  };
}
