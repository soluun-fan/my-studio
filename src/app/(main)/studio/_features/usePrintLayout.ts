"use client";

import { useContext, useMemo } from "react";
import { hemLevel } from "@/lib/prints/hemLevel";
import { motifPlacement } from "@/lib/prints/motifPlacement";
import { pieceAnchors } from "@/lib/prints/pieceAnchors";
import { printOffsets } from "@/lib/prints/printOffsets";
import { PRINT_REPEATS } from "@/lib/prints/printRepeats";
import { ClothLookContext } from "./ClothLookContext";

/**
 * How the print lies on the drafted pieces (D-72), worked out once per design: where each piece's print starts (matched at the
 * seams), the anchors its match marks go on, each hem a border runs along, where the placed motif sits, and whether the print
 * is laid one way. Null outside the studio.
 */
export function usePrintLayout() {
  const look = useContext(ClothLookContext);
  return useMemo(() => {
    if (!look) return null;
    const { pattern, spec, dye } = look, plan = spec.prints;
    const offsets = printOffsets(pattern, dye.print, plan);
    const anchors = Object.fromEntries(pattern.pieces.map((piece) => [piece.id, pieceAnchors(piece)]));
    const hems = plan?.border || plan?.sleeveBands ? Object.fromEntries(pattern.pieces.flatMap((piece) => { const hem = hemLevel(piece); return hem ? [[piece.id, hem]] : []; })) : {};
    const isOneWay = plan?.isOneWay ?? PRINT_REPEATS[dye.print].isOneWay;
    return { look, plan, offsets, anchors, hems, motif: motifPlacement(pattern, plan), isOneWay: dye.print !== "plain" && isOneWay };
  }, [look]);
}

export type PrintLayout = NonNullable<ReturnType<typeof usePrintLayout>>;
