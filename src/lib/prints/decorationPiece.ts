import type { DecorationSpot } from "@/types/photoDecoration";
import type { DraftedPattern, PatternPiece } from "@/types/pattern";

/** The pieces a region is looked for on, best first: a top's or dress's, a skirt's, trousers'. */
const NAMED: Record<DecorationSpot["region"], string[]> = {
  front: ["front", "skirtFront", "pantsFront"],
  back: ["back", "skirtBack", "pantsBack"],
  sleeve: ["sleeve", "topSleeve"],
  collar: ["collar", "neckband", "collarStand"],
};
/** Otherwise a piece whose id names the region, but no band, facing, lining or edging cut from it. */
const LIKE: Record<DecorationSpot["region"], RegExp> = { front: /front/i, back: /back/i, sleeve: /sleeve/i, collar: /collar|neckband/i };
const NOT = /band|facing|lining|edging|placket|pocket|interfacing|inner|under|strip|deel/i;

/**
 * The pattern piece a decoration's region lies on (D-82): the garment's front, back, sleeve or collar; on a deel its cut-in-one body
 * (front, back and sleeves) or its collar (D-83). Null when the garment has no such piece.
 */
export function decorationPiece(pattern: DraftedPattern, region: DecorationSpot["region"]): PatternPiece | null {
  // A deel is cut in one over the shoulder and down its sleeves (D-83): front, back and sleeves are all its body.
  const deel = pattern.pieces.find(({ id }) => id === (region === "collar" ? "deelCollar" : "deelBody"));
  if (deel || pattern.pieces.some(({ id }) => id === "deelBody")) return deel ?? null;
  for (const id of NAMED[region]) {
    const piece = pattern.pieces.find((each) => each.id === id);
    if (piece) return piece;
  }
  return pattern.pieces.find(({ id }) => LIKE[region].test(id) && !(region !== "collar" && NOT.test(id))) ?? null;
}
