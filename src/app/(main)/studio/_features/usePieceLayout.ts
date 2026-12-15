"use client";

import type { ClothPieceId } from "@/types/freePiece";
import { useEffect, useState } from "react";
import type { GarmentKind, PieceLayout, PiecePlacement } from "@/types/pattern";
import { pieceLayoutSchema, type SavedPieceLayout } from "./pieceLayoutSchema";

const STORAGE_KEY = "uran.studio.layout.v1";

function readSaved(): SavedPieceLayout | null {
  try {
    const parsed = pieceLayoutSchema.safeParse(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * Where pieces lie on the 2D sheet when moved, turned or flipped by hand (CLO's Transform Pattern). Layout only, so it never
 * re-drapes the cloth. It belongs to the garment it was made on, as moved points do; kept in this browser unless a link opened
 * another design (`shouldRestore` false).
 */
export function usePieceLayout(kind: GarmentKind, shouldRestore: boolean) {
  const [saved, setSaved] = useState<SavedPieceLayout | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    const restored = shouldRestore ? readSaved() : null;
    const timer = window.setTimeout(() => { if (restored) setSaved(restored); setIsLoaded(true); }, 0);
    return () => window.clearTimeout(timer);
  }, [shouldRestore]);
  useEffect(() => {
    if (!isLoaded) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch { /* storage blocked: the layout lasts this visit */ }
  }, [saved, isLoaded]);
  const layout: PieceLayout = saved?.kind === kind ? saved.pieces : {};
  const place = (piece: ClothPieceId, placement: PiecePlacement | null) => setSaved((current) => {
    const pieces = { ...(current?.kind === kind ? current.pieces : {}) };
    if (placement) pieces[piece] = placement;
    else delete pieces[piece];
    return { kind, pieces };
  });
  return { layout, saved, place, restoreLayout: setSaved };
}
