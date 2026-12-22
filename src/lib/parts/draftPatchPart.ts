import type { PatchPart, PatchPlace } from "@/types/addedPart";
import type { PieceDraft } from "@/types/pattern";
import { patchOutline } from "@/lib/ornaments/patchOutline";

/**
 * A patch as a pattern piece, the size of its place on the garment: its top hemmed and left open, its sides and bottom sewn on flat, as
 * the chest pocket (D-55). A round or diamond appliqué (D-71) is cut to its shape, its allowance turned under and stitched down all round.
 */
export function draftPatchPart({ id, name, look }: Pick<PatchPart, "id" | "name" | "look">, place: PatchPlace): PieceDraft {
  const width = place.right - place.left, depth = place.bottom - place.top;
  if (look === "circle" || look === "diamond") {
    const [first, ...rest] = patchOutline(look, width, depth);
    return {
      id, look, part: place, cut: "single", ...(name && { name }), start: first,
      outline: [...rest, first].map((to) => ({ kind: "line" as const, to, edge: "sewn" })),
      notches: [], grainline: { from: { x: width / 2, y: depth * 0.25 }, to: { x: width / 2, y: depth * 0.75 } }, labelAt: { x: width * 0.3, y: depth * 0.5 }, dimensions: [],
    };
  }
  return {
    id, look: "patch", part: place, cut: "single", ...(name && { name }),
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: width, y: 0 }, isHem: true, edge: "top" },
      { kind: "line", to: { x: width, y: depth }, edge: "sewn" },
      { kind: "line", to: { x: 0, y: depth }, edge: "sewn" },
      { kind: "line", to: { x: 0, y: 0 }, edge: "sewn" },
    ],
    notches: [],
    grainline: { from: { x: width / 2, y: depth * 0.25 }, to: { x: width / 2, y: depth * 0.8 } },
    labelAt: { x: width * 0.2, y: depth * 0.5 },
    dimensions: [],
  };
}
