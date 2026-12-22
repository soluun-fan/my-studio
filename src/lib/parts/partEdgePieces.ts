import type { PartEdge } from "@/types/addedPart";
import type { DraftedPattern, PatternPiece, PieceId } from "@/types/pattern";

/** The pieces an edge is made of and the tag it carries there; `rings`: how many closed rings it makes; `turn`: see `NECK_TURN`. */
export type PartEdgePieces = { pieces: PatternPiece[]; edge: string; rings: number; turn?: number };

/**
 * How far (radians) a neckline turns round on the garment laid open: all the way, less four shoulder slopes of about 20°. An edge drawn
 * `d` cm outside it over the shoulders, as a flat collar's is, is `d` × this longer, whatever the neck's shape. A top held below the
 * shoulders by a band is a straight tube there: no turn.
 */
const NECK_TURN = 2 * Math.PI - (4 * 20 * Math.PI) / 180;

/**
 * The drafted pieces a garment's edge runs over, and that edge's tag on them ("" where the draft leaves the hem untagged: it is the
 * piece's `isHem` segments). Empty when the garment has no such edge.
 */
export function partEdgePieces({ pieces }: Pick<DraftedPattern, "pieces">, on: PartEdge): PartEdgePieces {
  const found = (...ids: PieceId[]) => ids.flatMap((id) => pieces.filter((piece) => piece.id === id));
  const isTagged = (piece: PatternPiece, tag: string) => piece.outline.some(({ edge }) => edge === tag);
  if (on === "neckline") {
    const edge = pieces.some(({ id }) => id === "topBand") ? "top" : "neck";
    // A raglan's sleeves reach the neckline.
    return { pieces: found("front", "back", "sleeve").filter((piece) => isTagged(piece, edge)), edge, rings: 1, ...(edge === "neck" && { turn: NECK_TURN }) };
  }
  // Each armhole is its own ring, half on the front and half on the back.
  if (on === "armhole") return { pieces: found("front", "back").filter((piece) => isTagged(piece, "armhole")), edge: "armhole", rings: 2 };
  if (on === "waist") {
    const seam = found("front", "back").filter((piece) => isTagged(piece, "waist"));
    return seam.length ? { pieces: seam, edge: "waist", rings: 1 } : { pieces: found("skirtFront", "skirtBack", "pantsFront", "pantsBack"), edge: "top", rings: 1 };
  }
  if (on === "sleeveHem") {
    const cuff = found("cuff");
    return { pieces: cuff.length ? cuff : found("sleeve"), edge: "", rings: 2 };
  }
  const legs = found("pantsFront", "pantsBack"), skirt = found("skirtFront", "skirtBack");
  return { pieces: legs.length ? legs : skirt.length ? skirt : found("front", "back"), edge: "", rings: legs.length ? 2 : 1 };
}
