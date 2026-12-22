import type { StyleOptions } from "@/types/pattern";

/** The leather kind a piece is drawn in (D-91): a sash worn as a leather or silver-plated belt; null for every other piece and belt. */
export function leatherBeltOf(pieceId: string, style: StyleOptions | undefined): "leather" | "plates" | null {
  if (pieceId !== "sash") return null;
  return style?.beltKind === "leather" || style?.beltKind === "plates" ? style.beltKind : null;
}
