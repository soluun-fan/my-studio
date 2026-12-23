"use client";

import type { ClothPieceId } from "@/types/freePiece";
import { shapeTargetAt } from "./shapeTargetAt";
import { useShape } from "./useShape";

type PickPiece = (piece: ClothPieceId, isAdding: boolean) => void;

/**
 * What a tap on the 3D garment does: it takes hold of what was tapped to shape it (a part, the sleeves, the length); with Shift a
 * piece is picked as before (`otherwise`). `shown`: the pieces to outline, the part being shaped among them; `isPicked`: a part is being shaped, so its bar is up.
 */
export function usePickToShape(selected: ClothPieceId[], otherwise: PickPiece): { pick: PickPiece; shown: ClothPieceId[]; canShape: boolean; isPicked: boolean; isTapToShape: boolean } {
  const shape = useShape(), target = shape?.target;
  const pick: PickPiece = (piece, isAdding) => {
    if (!shape || isAdding || shape.spec.isDrawnOnly) return otherwise(piece, isAdding);
    shape.select(shapeTargetAt(shape.spec, piece));
  };
  return { pick, shown: target?.kind === "part" ? [...selected, target.id as ClothPieceId] : selected, canShape: shape !== null, isPicked: target?.kind === "part", isTapToShape: shape !== null && !target };
}
