import { heldPart } from "@/lib/pattern/heldPart";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import type { AddedPartId, PatchPart } from "@/types/addedPart";
import type { PhotoDecoration } from "@/types/photoDecoration";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { decorationPiece } from "./decorationPiece";

/**
 * A bow seen on the front or back of a photographed garment made for real (D-82 over D-73): a tied bow, its own strip on the pattern
 * with its sewing step, at the spot it was seen, as wide and deep as seen (within a patch's limits). Its middle as shares of the opened
 * front or back (`PatchPart.at`: x grows to the wearer's left), down as the same share of the piece. Undefined for any other kind, a
 * place a patch cannot go, or a garment that takes no generated parts (a jacket, a deel, one drawn by hand).
 */
export function decorationPart(spec: GarmentSpec, pattern: DraftedPattern, { kind, spot }: PhotoDecoration, id: AddedPartId): PatchPart | undefined {
  if (kind !== "bow" || (spot.region !== "front" && spot.region !== "back") || spec.isDrawnOnly || !partEdgesOf(spec).length) return undefined;
  const piece = decorationPiece(pattern, spot.region);
  if (!piece) return undefined;
  const reach = Math.max(1, piece.bounds.maxX);
  return heldPart({
    id, kind: "patch", source: "photo", look: "bow", on: spot.region,
    at: { x: 0.5 + spot.acrossCm / (2 * reach), y: spot.downShare }, width: spot.widthCm, depth: spot.widthCm * spot.aspect,
  });
}
