"use client";

import { useState } from "react";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceContact, PieceContacts } from "@/types/layers";
import { withPieceContact } from "./withPieceContact";

/**
 * Each piece's simulation settings (CLO): layer, shrinkage, pressure, elastic, glue, freeze/deactivate. The Property Editor no
 * longer sets them (owner, 2026-12-18); those of a saved design, project or undo step still drape, and the belt and tie commands
 * set their own pieces' (`setPieceContact`, merged by `withPieceContact`).
 */
export function usePieceContacts() {
  const [contacts, setContacts] = useState<PieceContacts>({});
  const setPieceContact = (piece: ClothPieceId, change: PieceContact) => setContacts((current) => withPieceContact(current, piece, change));
  /** Settings saved in this browser, in a project file or in an undo step. */
  const restore = (saved: PieceContacts | undefined) => setContacts(saved ?? {});
  return { pieceContacts: Object.keys(contacts).length > 0 ? contacts : undefined, setPieceContact, restore };
}
