import type { DeelCollar } from "@/types/deel";
import type { DeelAllowances, DeelPatternPiece } from "@/types/deelPattern";
import { cutLineOf } from "./cutLineOf";

/**
 * The half stand collar as a cuttable piece: back centre on the fold (last edge, x = 0), allowance on the base, front
 * and top. The fold lies along the lengthwise grain, so the grainline runs parallel to the back centre (across the collar).
 * The shoulder notch is a short nick through the base allowance, matched to the deel's shoulder fold when sewing.
 */
export function deelCollarPiece(collar: DeelCollar, allowances: DeelAllowances): DeelPatternPiece {
  const { outline, shoulderNotch } = collar;
  const last = outline.length - 1;
  const cut = cutLineOf(
    outline,
    outline.map((_, i) => (i === last ? 0 : allowances.collar)),
  );
  const top = outline[last];
  const length = Math.max(...outline.map((p) => p.x));

  return {
    id: "collar",
    net: outline,
    cut,
    folds: [[top, outline[0]]],
    grain: [
      { x: length * 0.62, y: top.y * 0.2 },
      { x: length * 0.62, y: top.y * 0.8 },
    ],
    lines: [{ kind: "cut", label: "shoulderNotch", points: [shoulderNotch, { x: shoulderNotch.x, y: shoulderNotch.y + allowances.collar }] }],
  };
}
