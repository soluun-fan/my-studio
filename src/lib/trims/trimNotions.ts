import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { spanPoints } from "@/lib/sewing/spanPoints";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import type { TrimNotion } from "@/types/trimNotion";
import { BELT_TYPES } from "./beltTypes";

const KIND_OF_BELT = { leather: "strap", suede: "strap", webbing: "strap", elastic: "elastic", sash: "fabricBelt" } as const;

/**
 * The trims added to the garment (D-64), in the order they were added, with the sizes read from the 2D pattern as edited: each
 * belt or tie piece (its long side as length; an elastic belt shortened by the share it is stretched to), then each zip (the
 * length of its first seam side). Pieces drawn by hand are not trims.
 */
export function trimNotions(spec: GarmentSpec, pattern: DraftedPattern): TrimNotion[] {
  const pieces = (spec.freePieces ?? []).flatMap((free): TrimNotion[] => {
    const piece = pattern.pieces.find(({ id }) => id === free.id);
    if (!free.trim || !piece) return [];
    const { points } = flattenOutline(piece.start, piece.outline);
    const xs = points.map(({ x }) => x), ys = points.map(({ y }) => y);
    const across = Math.max(...xs) - Math.min(...xs), down = Math.max(...ys) - Math.min(...ys);
    const making = free.trim.kind === "belt" ? BELT_TYPES[free.trim.type] : undefined;
    const length = Math.max(across, down) * (making?.stretched ?? 1);
    return [{
      kind: free.trim.kind === "belt" ? KIND_OF_BELT[free.trim.type] : "tie", name: free.name ?? piece.name ?? free.id,
      widthCm: Math.round(Math.min(across, down) * 10) / 10, lengthCm: Math.round(length), allowanceCm: free.allowance,
      isBought: Boolean(making?.fabric),
    }];
  });
  const zippers = (spec.zippers ?? []).flatMap((zipper): TrimNotion[] => {
    const piece = pattern.pieces.find(({ id }) => id === zipper.a.piece);
    return piece ? [{ kind: "zipper", lengthCm: Math.round(polylineLength(spanPoints(piece.start, piece.outline, zipper.a))) }] : [];
  });
  return [...pieces, ...zippers];
}
