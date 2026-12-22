import { draftKindPattern } from "@/lib/pattern/draftKindPattern";
import { outlineVertices } from "@/lib/pattern/outlineVertices";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import type { ClayControl, ClayCorner } from "@/types/shaping";

/** A hem corner at the side: the edge before it is the side (or a slit), never the fold or a front opening. */
const isSideHem = (name: string) => /^(side|slit)>hem$/.test(name) || /^hem>(side|slit)$/.test(name);
/** A sleeve's hem corner: either end of its hem. */
const isSleeveHem = (name: string) => name.endsWith(">hem") || name.startsWith("hem>");

/**
 * The outline corners a width control moves, as drafted (moves are offsets from the draft): the side hem corner of each piece of
 * a front and back (both must have one, else none), or the two hem corners of the sleeve. Empty when the garment has none.
 */
export function clayCorners(spec: GarmentSpec, control: ClayControl): ClayCorner[] {
  if (control.kind !== "hemWidth" && control.kind !== "sleeveWidth") return [];
  const pieces: ClothPieceId[] = control.kind === "hemWidth" ? control.pieces : ["sleeve"];
  const drafted = draftKindPattern(spec).pieces;
  const corners = pieces.map((id) => {
    const piece = drafted.find((one) => one.id === id);
    if (!piece) return [];
    const vertices = outlineVertices(piece), xs = vertices.map(({ at }) => at.x);
    const middle = (Math.min(...xs) + Math.max(...xs)) / 2;
    return vertices.filter(({ name, isOnFold }) => !isOnFold && (control.kind === "hemWidth" ? isSideHem(name) : isSleeveHem(name))).map(({ name, at }): ClayCorner => {
      const outward = at.x >= middle ? 1 : -1;
      return { piece: id, name, outward, moved: outward * (spec.pointMoves?.[id]?.[name]?.x ?? 0), at };
    });
  });
  const isWhole = control.kind === "hemWidth" ? corners.every((one) => one.length === 1) : corners[0]?.length === 2;
  return isWhole ? corners.flat() : [];
}
