import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { BELT_TYPES } from "./beltTypes";

/**
 * The pattern without the belt pieces that are bought rather than cut from the garment fabric (leather, suede, webbing, elastic;
 * D-64), so the fabric needed counts only what is cut from it. A sash, a tie and pieces drawn by hand stay.
 */
export function withoutBoughtTrims(pattern: DraftedPattern, spec: GarmentSpec): DraftedPattern {
  const bought = new Set<string>((spec.freePieces ?? []).flatMap(({ id, trim }) => (trim?.kind === "belt" && BELT_TYPES[trim.type].fabric ? [id] : [])));
  return bought.size ? { ...pattern, pieces: pattern.pieces.filter(({ id }) => !bought.has(id)) } : pattern;
}
