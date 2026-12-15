"use client";

import { useEffect } from "react";
import type { ClothPieceId } from "@/types/freePiece";

/** Scrolls the 2D pattern so the selected piece is in view (e.g. after clicking it in 3D). */
export function useScrollToPiece(container: HTMLElement | null, piece: ClothPieceId | null) {
  useEffect(() => {
    if (!container || !piece) return;
    const target = container.querySelector(`[data-piece="${piece}"]`);
    target?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  }, [container, piece]);
}
