import type { DistortionBand, FlatDistortion } from "@/types/flatten";

/** Within this fraction of its 3D length an edge reads as true to the surface. */
const TRUE_WITHIN = 0.03;
/** Stretched by more than this fraction, an edge reads as stretched too far. */
const TOO_FAR = 0.06;

/**
 * The distortion map's band of each flattened triangle (plan B14), from its edge lengths against the surface: whichever of
 * its longest stretch or its deepest shrink departs more from 1 decides. Within ±3 % it is true; past +6 % stretched too
 * far. A piece cut with negative ease (a stretch fit) reads as shrunk throughout, as it should.
 */
export function distortionBands({ longest, shortest }: FlatDistortion): DistortionBand[] {
  return Array.from(longest, (stretch, t) => {
    const grow = stretch - 1, shrink = 1 - shortest[t];
    if (Math.max(grow, shrink) <= TRUE_WITHIN) return "true";
    if (shrink > grow) return "shrunk";
    return grow > TOO_FAR ? "overstretched" : "stretched";
  });
}
