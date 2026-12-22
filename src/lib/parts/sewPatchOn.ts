import type { AddedPartId, PatchLook, PatchPlace } from "@/types/addedPart";
import { patchOnMark } from "@/lib/ornaments/patchOnMark";
import { patchOutline } from "@/lib/ornaments/patchOutline";
import type { GarmentPiece, GarmentSeam } from "@/types/garment";

/**
 * A patch laid over its place on the front or back, one layer out: sewn along its sides and bottom to a mark there, its hemmed top left
 * open, as the chest pocket (`chestPocket`). A shaped one (D-71: an appliqué, a tied bow) is cut to its shape and stitched round.
 */
export function sewPatchOn({ pieces, seams }: { pieces: GarmentPiece[]; seams: GarmentSeam[] }, id: AddedPartId, place: PatchPlace, look?: PatchLook): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const key = `${place.piece}${place.leg ?? ""}`, base = pieces.find((piece) => piece.key === key);
  if (!base) return { pieces, seams };
  // The right leg is the drafted one mirrored.
  const [from, to] = place.leg === "Right" ? [-place.right, -place.left] : [place.left, place.right];
  const [left, right, top, bottom] = [from / 100, to / 100, place.top / 100, place.bottom / 100];
  if (look) {
    const shaped = patchOnMark(base, id, id, patchOutline(look, right - left, bottom - top).map(({ x, y }) => ({ x: left + x, y: top + y })));
    return { pieces: [...pieces.map((piece) => (piece === base ? shaped.base : piece)), shaped.piece], seams: [...seams, shaped.seam] };
  }
  const sewn = [{ x: left, y: top }, { x: left, y: bottom }, { x: right, y: bottom }, { x: right, y: top }];
  const patch: GarmentPiece = {
    key: id, pieceId: id, finish: "fabric", hems: ["top"],
    // Walked as the piece under it is: across the top towards +x, then back round the sewn sides (drawn the other way, as the mark is).
    edges: [{ name: "top", points: [sewn[0], sewn[3]] }, { name: "sewn", points: sewn, isBackwards: true }],
    placement: { ...base.placement, layer: 1 },
    lines: [{ points: [...sewn, sewn[0]], isCut: false }],
  };
  const marked = { ...base, marks: [...(base.marks ?? []), { name: id, points: sewn }] };
  return { pieces: [...pieces.map((piece) => (piece === base ? marked : piece)), patch], seams: [...seams, { a: [id, "sewn"], b: [key, `mark:${id}`] }] };
}
