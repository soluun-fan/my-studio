import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { DraftedPattern } from "@/types/pattern";

/** The sash is tied snug: its ring holds to the body's waist plus this much (m) for the cloth under it. */
const OVER_CLOTH_M = 0.03;

/**
 * The sash as worn (D-38): a ring round the waist seam, closed at the back, not sewn to the dress but held round it by its own
 * snugness. Its tails and bow are on the pattern only. None when the pattern has no sash.
 */
export function sashRing(pattern: DraftedPattern, waistCm: number, bodices: GarmentPiece[], neckY: number): Pick<GarmentDesign, "pieces" | "seams"> {
  const sash = pattern.pieces.find(({ id }) => id === "sash");
  if (!sash) return { pieces: [], seams: [] };
  const waistEdges = bodices.flatMap(({ edges }) => edges.filter(({ name }) => name.startsWith("waist")));
  const length = waistEdges.reduce((sum, { points }) => sum + polylineLength(points), 0);
  const height = (sash.dimensions.find(({ kind }) => kind === "bandWidth")?.value ?? 8) / 200;
  const waistY = bodices.find(({ key }) => key === "back")!.edges.find(({ name }) => name === "waistRight")!.points[0].y;
  const corners = [{ x: 0, y: 0 }, { x: length, y: 0 }, { x: length, y: -height }, { x: 0, y: -height }];
  const piece: GarmentPiece = {
    key: "sash", pieceId: "sash", finish: "band", hems: [], elasticLength: Math.min(length, waistCm / 100 + OVER_CLOTH_M),
    edges: [
      { name: "bottom", points: [corners[0], corners[1]] },
      { name: "end", points: [corners[1], corners[2]] },
      { name: "top", points: [corners[2], corners[3]] },
      { name: "start", points: [corners[0], corners[3]], isBackwards: true },
    ],
    placement: { round: "ring", turn: Math.PI, at: { x: 0, y: 0 }, y: neckY - waistY - height / 2, across: -1, isOver: true },
    lines: [{ points: [...corners, corners[0]], isCut: false }],
  };
  return { pieces: [piece], seams: [{ a: ["sash", "start"], b: ["sash", "end"] }] };
}
