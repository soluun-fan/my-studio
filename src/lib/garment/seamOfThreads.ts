import type { GarmentDesign } from "@/types/garment";
import type { CutGarment } from "./cutGarment";

/** The seam (or, after the seams, the dart) each sewing thread belongs to, in the order `cutGarment` lists its threads. */
export function seamOfThreads({ pieces, seams }: GarmentDesign, { edges, threads }: CutGarment): Uint32Array {
  const lengths = [
    ...seams.map(({ a: [key, edge] }) => edges[pieces.findIndex((piece) => piece.key === key)][edge].length),
    ...pieces.flatMap((piece, k) => (piece.darts ?? []).map((dart) => edges[k][`dart:${dart.name}:a`].length)),
  ];
  const seamOf = new Uint32Array(threads.a.length);
  let at = 0;
  lengths.forEach((length, seam) => { seamOf.fill(seam, at, at + length); at += length; });
  return seamOf;
}
