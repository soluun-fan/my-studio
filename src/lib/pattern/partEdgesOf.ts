import type { PartEdge } from "@/types/addedPart";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import { draftKindPattern } from "./draftKindPattern";

/**
 * The edges a generated part (`GarmentSpec.addedParts`) can be sewn to on this garment, read off the pieces it is drafted with; a
 * part on any other edge is left out of the pattern and the 3D garment (it stays in the spec). The neckline needs its closed band:
 * a collar or a back zip opens it; side slits do the same to a hem. A dress gets a waist seam for a part sewn there; a tee has none, so its peplum hangs from the hem.
 * Trousers take none at the hem: at their usual lengths it lies in a heap on the floor, where the solver cannot keep cloth out of cloth.
 */
export function partEdgesOf(spec: GarmentSpec): PartEdge[] {
  // A deel's and a jacket's open fronts leave no closed edge at neck and hem, and their sleeves with a part are not drape-tested yet.
  if (spec.isDrawnOnly || spec.kind === "deel" || spec.kind === "jacket") return [];
  const ids = new Set<ClothPieceId>(draftKindPattern(spec).pieces.map(({ id }) => id));
  const { style } = spec, { collar, backZip } = style;
  const edges: PartEdge[] = [];
  if (!collar && (ids.has("topBand") || (ids.has("neckband") && !backZip))) edges.push("neckline");
  // A sleeveless dress's armholes, bound by their bands (D-67); a top cut off the shoulders has none.
  if (ids.has("armholeBand")) edges.push("armhole");
  if (ids.has("sleeve")) edges.push("sleeveHem");
  if (spec.kind === "dress" || ids.has("waistband")) edges.push("waist");
  // A split hem has no closed edge to sew a ring to.
  if (!style.hasSideSlits && (ids.has("front") || ids.has("skirtFront"))) edges.push("hem");
  return edges;
}
