"use client";

import { useContext, useMemo } from "react";
import { pieceDyeOf } from "@/lib/prints/pieceDyeOf";
import { printOffsets } from "@/lib/prints/printOffsets";
import type { ClothPieceId } from "@/types/freePiece";
import { ClothLookContext } from "./ClothLookContext";

/**
 * Where the print starts on one cloth piece in 3D (mm across and along it, D-72): the 2D sheet's match, so stripes meet at the
 * same seams on the garment as on the pattern. Undefined where nothing moves (or the piece is not on the 2D pattern).
 */
export function usePartPrintShift(piece: ClothPieceId): { dx: number; dy: number } | undefined {
  const look = useContext(ClothLookContext);
  return useMemo(() => {
    if (!look) return undefined;
    const print = pieceDyeOf(look.dye, look.spec.prints, piece).print;
    const offset = printOffsets(look.pattern, print, look.spec.prints)[piece];
    return offset ? { dx: offset.dx * 10, dy: offset.dy * 10 } : undefined;
  }, [look, piece]);
}
