import type { GarmentPiece, GarmentSeam, PieceEdge } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** Bends this many times stiffer than the fabric: a zip's tapes and teeth. TODO(pattern-maker). */
const ZIP_STIFFNESS = 4;

/**
 * A quarter zip (D-53) in the front's opening, in the front's own frame: two tapes, each half the opening wide, sewn to its sides
 * and across its foot, held together along centre front (zipped up). They take the placket strips' keys (`placketUnder` on the
 * wearer's left, `placketOver` on the right), so the collar is sewn to their tops (`topOut`) the same way.
 */
export function zipTapes(front: GarmentPiece): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const left = front.edges.find(({ name }) => name === "placketLeft")?.points;
  if (!left) throw new Error("No opening on the front for the zip");
  const [top, foot, half] = [left.at(-1)!.y, left[0].y, left[0].x];
  const at = (x: number, y: number): Point => ({ x, y });
  const tape = (key: string, edges: PieceEdge[], corners: Point[]): GarmentPiece => ({
    key, pieceId: "placket", edges, finish: "band", hems: [], strengthen: ZIP_STIFFNESS, placement: front.placement,
    lines: [{ points: [...corners, corners[0]], isCut: false }],
  });
  // Walked as the front is: across the top towards +x, down the +x side, back along the foot, up the −x side.
  const under = tape("placketUnder", [
    { name: "topOut", points: [at(0, top), at(half, top)] },
    { name: "outer", points: [at(half, foot), at(half, top)], isBackwards: true },
    { name: "foot", points: [at(0, foot), at(half, foot)], isBackwards: true },
    { name: "teeth", points: [at(0, foot), at(0, top)] },
  ], [at(0, top), at(half, top), at(half, foot), at(0, foot)]);
  const over = tape("placketOver", [
    { name: "topOut", points: [at(-half, top), at(0, top)] },
    { name: "teeth", points: [at(0, foot), at(0, top)], isBackwards: true },
    { name: "foot", points: [at(0, foot), at(-half, foot)] },
    { name: "outer", points: [at(-half, foot), at(-half, top)] },
  ], [at(-half, top), at(0, top), at(0, foot), at(-half, foot)]);
  return {
    pieces: [under, over],
    seams: [
      { a: ["placketUnder", "outer"], b: ["front", "placketLeft"] },
      { a: ["placketUnder", "foot"], b: ["front", "placketBaseLeft"] },
      { a: ["placketOver", "outer"], b: ["front", "placketRight"] },
      { a: ["placketOver", "foot"], b: ["front", "placketBaseRight"] },
      { a: ["placketUnder", "teeth"], b: ["placketOver", "teeth"] },
    ],
  };
}
