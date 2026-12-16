import { outlineVertices } from "@/lib/pattern/outlineVertices";
import type { PieceDraft } from "@/types/pattern";

/** The part key (`<segment key>/<n>`) of outline segment `index`: recorded once the outline is edited, else its start point's name. */
export function partKeyAt(piece: PieceDraft, index: number): string {
  return piece.partKeys?.[index] ?? `${outlineVertices(piece)[index]?.name}/0`;
}
