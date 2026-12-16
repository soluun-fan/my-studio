"use client";

import { useEffect } from "react";
import type { ClothPieceId } from "@/types/freePiece";
import type { Tack } from "@/types/layers";
import { tackTool } from "./tackTool";

/** As `pieceContactsSchema` allows. */
const MOST_TACKS = 16;

/** Lets the Tack tool add the tacks that start on this piece (the one the Property Editor shows) to its settings. */
export function usePieceTacks(piece: ClothPieceId, tacks: Tack[] | undefined, setTacks: (tacks: Tack[]) => void) {
  useEffect(() => {
    tackTool.register({ piece, add: (tack) => setTacks([...(tacks ?? []), tack].slice(-MOST_TACKS)) });
    return () => tackTool.register(null);
  });
}
