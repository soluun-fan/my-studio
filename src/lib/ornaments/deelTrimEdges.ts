import type { TrimEdge } from "@/types/addedPart";

/**
 * Where each deel edge a binding wraps lies on the 3D pieces (`deelDesign`), piece by piece, the edges of each in the order its outline
 * walks them: the opening down the outer front (F → З → З1 → C2), the collar's rounded top corners and top (its front ends below them are sewn together, D-83), each sleeve end (front and back
 * half), the hem of the back and the outer front.
 */
export const DEEL_TRIM_EDGES: Record<TrimEdge, readonly (readonly [string, readonly string[]])[]> = {
  opening: [["deelOuterFront", ["engerLow", "button", "engerTop", "engerCentre"]]],
  collarEdge: [["deelCollar", ["cornerLeft", "top", "cornerRight"]]],
  sleeveHem: [["deelSleeveOuter", ["wrist"]], ["deelSleeveBackLeft", ["wrist"]], ["deelSleeveInner", ["wrist"]], ["deelSleeveBackRight", ["wrist"]]],
  hem: [["deelBack", ["hem"]], ["deelOuterFront", ["hem"]]],
};
