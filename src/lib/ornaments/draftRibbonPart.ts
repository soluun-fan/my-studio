import type { PatchPart, PatchPlace } from "@/types/addedPart";
import type { PieceDraft } from "@/types/pattern";
import { ORNAMENT_SIZES } from "./ornamentSizes";

/**
 * The strip a bow or ribbon tie is made from (D-73), as big as it is tied on the garment (`place`): folded in half lengthwise, stitched
 * into a tube, turned and tied. A bow takes its two loops (each the bow's width), two tails (its depth less the ribbon) and the knot;
 * a ribbon tie a knot and two tails. The ribbon is a fifth of the tied depth wide. Straight grain along it. TODO(pattern-maker): sizes.
 */
export function draftRibbonPart({ id, name, look }: Pick<PatchPart, "id" | "name" | "look">, place: PatchPlace): PieceDraft {
  const width = place.right - place.left, depth = place.bottom - place.top, { ribbon, bowKnot } = ORNAMENT_SIZES;
  const band = Math.min(ribbon.max, Math.max(ribbon.min, depth * ribbon.share));
  const length = Math.round((look === "bow" ? 2 * width + 2 * Math.max(0, depth - band) + bowKnot * band : width + 2 * depth) * 10) / 10;
  const height = band * 2;
  return {
    id, look: look ?? "bow", part: place, cut: "single", ...(name && { name }),
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: length, y: 0 }, edge: "sewn" },
      { kind: "line", to: { x: length, y: height }, edge: "end" },
      { kind: "line", to: { x: 0, y: height }, edge: "free" },
      { kind: "line", to: { x: 0, y: 0 }, edge: "start" },
    ],
    notches: [{ at: { x: length / 2, y: 0 }, angle: 0, count: 1 }],
    guides: [{ from: { x: 0, y: band }, to: { x: length, y: band } }],
    grainline: { from: { x: length * 0.1, y: band / 2 }, to: { x: length * 0.4, y: band / 2 } },
    labelAt: { x: length * 0.55, y: band - 0.6 },
    dimensions: [
      { from: { x: 0, y: height }, to: { x: length, y: height }, kind: "bandLength", value: length, offset: -2 },
      { from: { x: length, y: 0 }, to: { x: length, y: height }, kind: "bandWidth", value: height, offset: 2.2 },
    ],
  };
}
