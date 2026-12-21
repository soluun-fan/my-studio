import type { ClothPieceId } from "@/types/freePiece";
import type { PieceContact, PieceContacts } from "@/types/layers";

/** What a piece is with nothing set: layer 0, no extra thickness, cut at full size (100 %) both ways, not strengthened (1 ×), a normal piece. */
const PLAIN: Required<Omit<PieceContact, "state" | "elastic" | "tacks" | "glue" | "steam" | "grip">> = { layer: 0, thicknessMm: 0, weftPct: 100, warpPct: 100, pressurePa: 0, strengthen: 1 };

/**
 * The pieces' simulation settings with one piece's `change` merged in (layer, thickness, shrinkage, state). A setting back at its
 * plain value (or an empty list of elastic edges, tacks or glue) is left out, and so is a piece with none left, so a garment with nothing set sends nothing.
 */
export function withPieceContact(contacts: PieceContacts, piece: ClothPieceId, change: PieceContact): PieceContacts {
  const merged: PieceContact = { ...contacts[piece], ...change };
  const kept = Object.fromEntries(Object.entries(merged).filter(([key, value]) => value !== undefined && PLAIN[key as keyof typeof PLAIN] !== value && !(Array.isArray(value) && value.length === 0)));
  const next = { ...contacts };
  if (Object.keys(kept).length === 0) delete next[piece];
  else next[piece] = kept as PieceContact;
  return next;
}
