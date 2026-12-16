"use client";

import { useState } from "react";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceContact, PieceContacts } from "@/types/layers";
import { withPieceContact } from "./withPieceContact";

/**
 * Each piece's simulation settings in the Property Editor (CLO): Layer and Additional Thickness – Collision (plan D3), Shrinkage
 * Weft / Warp (D6) and Freeze / Deactivate (D2). A change merges into the piece's settings; plain values are left out
 * (`withPieceContact`), so a garment with none sends none.
 */
export function usePieceContacts() {
  const [contacts, setContacts] = useState<PieceContacts>({});
  const setPieceContact = (piece: ClothPieceId, change: PieceContact) => setContacts((current) => withPieceContact(current, piece, change));
  /** Settings saved in this browser, in a project file or in an undo step. */
  const restore = (saved: PieceContacts | undefined) => setContacts(saved ?? {});
  return { pieceContacts: Object.keys(contacts).length > 0 ? contacts : undefined, setPieceContact, restore };
}
