import type { PieceDraft } from "@/types/pattern";
import type { PantsBlock } from "./calcPantsBlock";

/**
 * One trouser leg (front or back), cut twice. The centre front / back line is x = 0, the waist edge y = 0 and the
 * side seam on the right; the crotch point sticks out to the left.
 */
export function draftPantsLeg(block: PantsBlock, side: "front" | "back"): PieceDraft {
  const isFront = side === "front";
  const width = isFront ? block.frontWidth : block.backWidth;
  const extension = isFront ? block.frontExtension : block.backExtension;
  const rise = block.rise + (isFront ? 0 : 1.2);
  const { length, legHem } = block;
  const centre = (width - extension) / 2;
  const hemRight = { x: centre + legHem / 2, y: length };
  const hemLeft = { x: centre - legHem / 2, y: length };
  const crotch = { x: -extension, y: rise };
  // Knee notch on the inseam, halfway from the front's crotch level to the hem, laid off from the hem along the seam: the same
  // distance on front and back, so the long inseams are matched where they twist most easily.
  const inseam = Math.hypot(crotch.x - hemLeft.x, crotch.y - hemLeft.y);
  const kneeFromHem = Math.min((length - block.rise) / 2, inseam);
  const along = { x: (crotch.x - hemLeft.x) / inseam, y: (crotch.y - hemLeft.y) / inseam };
  const knee = { x: hemLeft.x + along.x * kneeFromHem, y: hemLeft.y + along.y * kneeFromHem };

  return {
    id: isFront ? "pantsFront" : "pantsBack",
    cut: "pair",
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: width, y: 0 }, edge: "top" },
      { kind: "line", to: hemRight, edge: "side" },
      { kind: "line", to: hemLeft, isHem: true },
      { kind: "line", to: crotch, edge: "inseam" },
      { kind: "cubic", c1: { x: -extension * 0.95, y: rise * 0.62 }, c2: { x: 0, y: rise * 0.5 }, to: { x: 0, y: 0 }, edge: "crotch" },
    ],
    notches: [
      { at: { x: width, y: rise }, angle: Math.PI / 2, count: isFront ? 1 : 2 },
      { at: knee, angle: Math.atan2(along.y, along.x), count: isFront ? 1 : 2 },
    ],
    grainline: { from: { x: centre, y: rise + 6 }, to: { x: centre, y: length - 8 } },
    labelAt: { x: width * 0.35, y: rise * 0.5 },
    dimensions: [
      { from: { x: 0, y: rise }, to: { x: width, y: rise }, kind: "quarterHip", value: width, offset: 0 },
      { from: { x: width, y: 0 }, to: { x: width, y: length }, kind: "length", value: length, offset: 3 },
      { from: hemLeft, to: hemRight, kind: "legWidth", value: legHem, offset: 2 },
    ],
  };
}
