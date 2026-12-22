import type { TrimEdge } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";

/**
 * The edges a binding (эмжээр) can wrap on this garment, and whether knot buttons can go down its opening (D-73): a deel's front
 * opening (энгэр), its stand collar's free edge, its sleeve ends and its hem, the edges its draft really has. Other garments take
 * none yet: their edges are rings the 3D sews another way (`partEdgesOf`).
 */
export function trimEdgesOf(spec: Pick<GarmentSpec, "kind" | "isDrawnOnly">): TrimEdge[] {
  if (spec.isDrawnOnly || spec.kind !== "deel") return [];
  return ["opening", "collarEdge", "sleeveHem", "hem"];
}
