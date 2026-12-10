import type { DeelAllowances, DeelPatternPiece } from "@/types/deelPattern";
import { cutLineOf } from "./cutLineOf";

/**
 * The half stand collar as a cuttable piece: back centre on the fold (last edge, x = 0), allowance on the base, front
 * and top. Grain along the collar's length: our assumption, the source does not say.
 */
export function deelCollarPiece(collar: { x: number; y: number }[], allowances: DeelAllowances): DeelPatternPiece {
  const last = collar.length - 1;
  const cut = cutLineOf(
    collar,
    collar.map((_, i) => (i === last ? 0 : allowances.collar)),
  );
  const top = collar[last];
  const length = Math.max(...collar.map((p) => p.x));

  return {
    id: "collar",
    net: collar,
    cut,
    folds: [[top, collar[0]]],
    grain: [
      { x: length * 0.2, y: top.y / 2 },
      { x: length * 0.6, y: top.y / 2 },
    ],
    lines: [],
  };
}
