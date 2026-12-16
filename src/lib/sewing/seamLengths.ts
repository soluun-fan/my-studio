import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentDesign } from "@/types/garment";
import type { SeamLength } from "@/types/sewing";
import { draftSeamId } from "./draftSeamId";

/**
 * How long each side of every seam of a garment is (C4, cm), with the seam's id (`draftSeamId`) and the difference `a − b`: a
 * drafted seam should match within its tolerance, a gathered one is longer on purpose. Listed in the design's own order.
 */
export function seamLengths(design: GarmentDesign): SeamLength[] {
  const lengthOf = ([key, name]: [string, string]) => {
    const edge = design.pieces.find((piece) => piece.key === key)?.edges.find((candidate) => candidate.name === name);
    return edge ? polylineLength(edge.points) * 100 : NaN;
  };
  return design.seams.map((seam) => {
    const a = lengthOf(seam.a), b = lengthOf(seam.b);
    return { id: draftSeamId(seam), a, b, difference: a - b };
  });
}
