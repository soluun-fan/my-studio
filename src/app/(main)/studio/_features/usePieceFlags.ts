"use client";

import { useEffect, useRef, useState } from "react";
import { SAVED_DESIGN } from "@/lib/constants";
import { pieceFlagsSchema } from "@/lib/pattern/pieceFlagsSchema";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceFlag, PieceFlags } from "@/types/pieceFlags";
import { useRegisterCommands } from "./useRegisterCommands";

const NONE: PieceFlags = {};

/**
 * Pieces hidden from the 2D and 3D views or locked against edits on the sheet (Object Browser, A5). Hidden pieces are still
 * cut and simulated, as CLO's. Kept in this browser like the design (restored once, saved on change), and in undo. 3D Garment ▸
 * Hide (D2) hides or shows the `selected` piece, ticked while hidden; greyed with nothing selected.
 */
export function usePieceFlags(shouldRestore: boolean, selected: ClothPieceId | null = null) {
  const [flags, setFlags] = useState<PieceFlags>(NONE);
  const hasRestored = useRef(false);
  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;
    try {
      const saved = shouldRestore ? pieceFlagsSchema.safeParse(JSON.parse(window.localStorage.getItem(SAVED_DESIGN.pieceFlagsKey) ?? "{}")) : null;
      if (saved?.success && Object.keys(saved.data).length > 0) { const found = saved.data; window.setTimeout(() => setFlags(found)); }
    } catch {
      // Unreadable storage: every piece shown and editable.
    }
  }, [shouldRestore]);
  useEffect(() => {
    const timer = window.setTimeout(() => { try { window.localStorage.setItem(SAVED_DESIGN.pieceFlagsKey, JSON.stringify(flags)); } catch { /* storage full or blocked */ } }, SAVED_DESIGN.delayMs);
    return () => window.clearTimeout(timer);
  }, [flags]);

  const toggle = (piece: ClothPieceId, key: keyof PieceFlag) => setFlags((now) => {
    const { [piece]: flag = {}, ...rest } = now;
    const next = { ...flag, [key]: !flag[key] };
    return next.hidden || next.locked ? { ...rest, [piece]: next } : rest;
  });
  useRegisterCommands({ "piece.hide": { run: () => { if (selected) toggle(selected, "hidden"); }, isEnabled: selected !== null, isChecked: Boolean(selected && flags[selected]?.hidden) } });
  return {
    flags,
    toggleHidden: (piece: ClothPieceId) => toggle(piece, "hidden"),
    toggleLocked: (piece: ClothPieceId) => toggle(piece, "locked"),
    restore: (saved: PieceFlags | undefined) => setFlags(saved && Object.keys(saved).length > 0 ? saved : NONE),
  };
}
