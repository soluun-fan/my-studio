import type { GarmentPiece, GarmentSeam, PieceEdge } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** Bends this many times stiffer than the fabric: a zip's tapes and teeth. TODO(pattern-maker). */
const ZIP_STIFFNESS = 4;

/**
 * A quarter zip (D-53) in the front's opening, or a back zip (P2.2) in the back's, in that piece's own frame: two tapes, each half
 * the opening wide, sewn to its sides and across its foot, held together along the centre (zipped up). At the front they take the
 * placket strips' keys (`placketUnder` on the +x side, `placketOver` on the other), so the collar is sewn to their tops (`topOut`)
 * the same way; `keys` names a back zip's.
 */
export function zipTapes(front: GarmentPiece, keys = { under: "placketUnder", over: "placketOver" }): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const left = front.edges.find(({ name }) => name === "placketLeft")?.points;
  if (!left) throw new Error(`No opening on the ${front.key} for the zip`);
  const [top, foot, half] = [left.at(-1)!.y, left[0].y, left[0].x];
  const at = (x: number, y: number): Point => ({ x, y });
  const tape = (key: string, edges: PieceEdge[], corners: Point[]): GarmentPiece => ({
    key, pieceId: "placket", edges, finish: "band", hems: [], strengthen: ZIP_STIFFNESS, placement: front.placement,
    lines: [{ points: [...corners, corners[0]], isCut: false }],
  });
  // Walked as the front is: across the top towards +x, down the +x side, back along the foot, up the −x side.
  const under = tape(keys.under, [
    { name: "topOut", points: [at(0, top), at(half, top)] },
    { name: "outer", points: [at(half, foot), at(half, top)], isBackwards: true },
    { name: "foot", points: [at(0, foot), at(half, foot)], isBackwards: true },
    { name: "teeth", points: [at(0, foot), at(0, top)] },
  ], [at(0, top), at(half, top), at(half, foot), at(0, foot)]);
  const over = tape(keys.over, [
    { name: "topOut", points: [at(-half, top), at(0, top)] },
    { name: "teeth", points: [at(0, foot), at(0, top)], isBackwards: true },
    { name: "foot", points: [at(0, foot), at(-half, foot)] },
    { name: "outer", points: [at(-half, foot), at(-half, top)] },
  ], [at(-half, top), at(0, top), at(0, foot), at(-half, foot)]);
  return {
    pieces: [under, over],
    seams: [
      { a: [keys.under, "outer"], b: [front.key, "placketLeft"] },
      { a: [keys.under, "foot"], b: [front.key, "placketBaseLeft"] },
      { a: [keys.over, "outer"], b: [front.key, "placketRight"] },
      { a: [keys.over, "foot"], b: [front.key, "placketBaseRight"] },
      { a: [keys.under, "teeth"], b: [keys.over, "teeth"] },
    ],
  };
}
