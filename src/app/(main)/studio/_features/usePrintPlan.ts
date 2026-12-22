"use client";

import type { Dispatch, SetStateAction } from "react";
import type { FabricDye } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import type { PrintPlan } from "@/types/prints";

/** An empty plan is no plan: the design saves as before. */
const tidy = (plan: PrintPlan): PrintPlan | undefined => {
  const kept = Object.fromEntries(Object.entries(plan).filter(([, value]) => value !== undefined && !(typeof value === "object" && Object.keys(value).length === 0)));
  return Object.keys(kept).length > 0 ? kept : undefined;
};

/**
 * How the print is laid on the design (D-72, `GarmentSpec.prints`): a piece's own colour and print (null: the garment's again)
 * and the plan's other choices. Each change is one undo step and is saved with the design; none of it is draped.
 */
export function usePrintPlan(setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const setPieceDye = (piece: ClothPieceId, change: Partial<FabricDye> | null) => setSpec((current) => {
    const pieces = { ...current.prints?.pieces };
    if (change) pieces[piece] = { ...pieces[piece], ...change };
    else delete pieces[piece];
    return { ...current, prints: tidy({ ...current.prints, pieces }) };
  });
  const change = (next: Partial<PrintPlan>) => setSpec((current) => ({ ...current, prints: tidy({ ...current.prints, ...next }) }));
  return { setPieceDye, change };
}
