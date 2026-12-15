"use client";

import { useState } from "react";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceContact, PieceContacts } from "@/types/layers";

/**
 * Each piece's Layer and Additional Thickness – Collision (CLO, plan D3): a change merges into the piece's settings, and a
 * piece back at layer 0 with no extra thickness is left out, so a garment with none sends none.
 */
export function usePieceContacts() {
  const [contacts, setContacts] = useState<PieceContacts>({});
  const setPieceContact = (piece: ClothPieceId, change: PieceContact) => setContacts((current) => {
    const merged = { ...current[piece], ...change };
    const next = { ...current };
    if ((merged.layer ?? 0) === 0 && (merged.thicknessMm ?? 0) === 0) delete next[piece];
    else next[piece] = merged;
    return next;
  });
  /** Settings saved in this browser, in a project file or in an undo step. */
  const restore = (saved: PieceContacts | undefined) => setContacts(saved ?? {});
  return { pieceContacts: Object.keys(contacts).length > 0 ? contacts : undefined, setPieceContact, restore };
}
