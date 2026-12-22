import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern } from "@/types/pattern";
import { SASH_TAIL_CM } from "@/lib/pattern/sashTailCm";
import { drawnInUnder } from "./drawnInUnder";
import { sashEnds } from "./sashEnds";
import { trunkGirthAt } from "./trunkGirthAt";

/** The sash is tied snug: its ring holds to the body's waist plus this much (m) for the cloth under it. */
const OVER_CLOTH_M = 0.06;

/**
 * The sash as worn (D-38): a ring round the waist seam, closed at the back, not sewn to the dress but held round it by its own
 * snugness. Its ends hang from a knot (`sashEnds`, D-71). None when the pattern has no sash.
 */
export function sashRing(pattern: DraftedPattern, mannequin: Mannequin, bodices: GarmentPiece[], neckY: number): Pick<GarmentDesign, "pieces" | "seams" | "drawnIn"> {
  const sash = pattern.pieces.find(({ id }) => id === "sash");
  if (!sash) return { pieces: [], seams: [] };
  const waistEdges = bodices.flatMap(({ edges }) => edges.filter(({ name }) => name.startsWith("waist")));
  const length = waistEdges.reduce((sum, { points }) => sum + polylineLength(points), 0);
  const height = (sash.dimensions.find(({ kind }) => kind === "bandWidth")?.value ?? 8) / 200;
  const waistY = bodices.find(({ key }) => key === "back")!.edges.find(({ name }) => name === "waistRight")!.points[0].y;
  const corners = [{ x: 0, y: 0 }, { x: length, y: 0 }, { x: length, y: -height }, { x: 0, y: -height }];
  const y = neckY - waistY - height / 2, body = trunkGirthAt(mannequin, y, y + height);
  const piece: GarmentPiece = {
    key: "sash", pieceId: "sash", finish: "band", hems: [], elasticLength: Math.min(length, body + OVER_CLOTH_M),
    edges: [
      { name: "bottom", points: [corners[0], corners[1]] },
      { name: "end", points: [corners[1], corners[2]] },
      { name: "top", points: [corners[2], corners[3]] },
      { name: "start", points: [corners[0], corners[3]], isBackwards: true },
    ],
    placement: { round: "ring", turn: Math.PI, at: { x: 0, y: 0 }, y, across: -1, isOver: true },
    lines: [{ points: [...corners, corners[0]], isCut: false }],
  };
  return { pieces: [piece, ...sashEnds(piece, SASH_TAIL_CM / 100)], seams: [{ a: ["sash", "start"], b: ["sash", "end"] }], drawnIn: drawnInUnder(piece, length, body) };
}
