"use client";

import type { ClothPieceId } from "@/types/freePiece";
import { shapeTargetAt } from "./shapeTargetAt";
import { useShape } from "./useShape";

type PickPiece = (piece: ClothPieceId, isAdding: boolean) => void;

/**
 * What a tap on the 3D garment does. In the guided studio it takes hold of what was tapped to shape it (a part, the sleeves, the
 * length); in pro mode only a generated part does, and other pieces are picked as before (`otherwise`), as they are with Shift. `shown`: the pieces to outline, the part being shaped among them; `isPicked`: a part is being shaped, so its bar is up.
 */
export function usePickToShape(selected: ClothPieceId[], otherwise: PickPiece): { pick: PickPiece; shown: ClothPieceId[]; canShape: boolean; isPicked: boolean; isTapToShape: boolean } {
  const shape = useShape(), target = shape?.target;
  const pick: PickPiece = (piece, isAdding) => {
    if (!shape || isAdding || shape.spec.isDrawnOnly) return otherwise(piece, isAdding);
    const tapped = shapeTargetAt(shape.spec, piece);
    if (shape.isGuided || tapped.kind === "part") return shape.select(tapped);
    shape.select(null);
    otherwise(piece, isAdding);
  };
  return { pick, shown: target?.kind === "part" ? [...selected, target.id as ClothPieceId] : selected, canShape: shape !== null, isPicked: target?.kind === "part", isTapToShape: Boolean(shape?.isGuided) && !target };
}
