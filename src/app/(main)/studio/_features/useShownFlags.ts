"use client";

import { useMemo } from "react";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import type { PieceFlags } from "@/types/pieceFlags";
import { stalePartIds } from "./stalePartIds";
import { useShape } from "./useShape";

/** Pieces not to draw: those hidden by hand (`flags`) and, while shaping, the old cloth of parts changed since `shown` was cut (`stalePartIds`). */
export function useShownFlags(flags: PieceFlags | undefined, shown: GarmentSpec, isShaping: boolean): PieceFlags | undefined {
  const shape = useShape(), now = isShaping ? (shape?.draft ?? shape?.spec) : undefined;
  return useMemo(() => {
    const stale = now ? stalePartIds(now, shown) : [];
    return stale.length === 0 ? flags : { ...flags, ...Object.fromEntries(stale.map((id) => [id as ClothPieceId, { hidden: true }])) };
  }, [flags, shown, now]);
}
