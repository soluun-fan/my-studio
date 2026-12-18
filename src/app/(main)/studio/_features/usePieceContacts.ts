"use client";

import { useState } from "react";
import type { PieceContacts } from "@/types/layers";

/**
 * Each piece's simulation settings (CLO): layer, shrinkage, pressure, elastic, glue, freeze/deactivate. No longer set in the studio
 * (owner, 2026-12-18): only those of a saved design, project or undo step are kept, and still drape.
 */
export function usePieceContacts() {
  const [contacts, setContacts] = useState<PieceContacts>({});
  /** Settings saved in this browser, in a project file or in an undo step. */
  const restore = (saved: PieceContacts | undefined) => setContacts(saved ?? {});
  return { pieceContacts: Object.keys(contacts).length > 0 ? contacts : undefined, restore };
}
