import type { DeelDraft, DeelInput } from "@/types/deel";
import type { DeelAllowances, DeelFit, DeelPattern } from "@/types/deelPattern";
import { deelBodyPiece } from "./deelBodyPiece";
import { deelCollarPiece } from "./deelCollarPiece";
import { DEEL_PATTERN_SETTINGS } from "./deelPatternSettings";
import { draftDeel } from "./draftDeel";
import { fitDeelInput } from "./fitDeelInput";

/**
 * The cuttable deel pattern: the OYU draft (`draftDeel`, unchanged) for the fitted input, plus seam allowances, folds,
 * grainlines and the measurements to mark. Pure and deterministic; all mm. Returns the draft too, for its checks.
 */
export function buildDeelPattern(
  input: DeelInput,
  fit: DeelFit,
  allowances: DeelAllowances = DEEL_PATTERN_SETTINGS.allowances,
): { pattern: DeelPattern; draft: DeelDraft } {
  const fitted = fitDeelInput(input, fit);
  const draft = draftDeel(fitted);
  const { A, A1, A2, B } = draft.points;
  const collarLength = Math.max(...draft.collar.outline.map((p) => p.x));

  return {
    draft,
    pattern: {
      pieces: [deelBodyPiece(draft, allowances), deelCollarPiece(draft.collar.outline, allowances)],
      dimensions: [
        { from: A, to: B, value: B.y - A.y, label: "length" },
        { from: A, to: A1, value: A1.x - A.x, label: "half" },
        { from: A, to: A2, value: A2.x - A.x, label: "sleeve" },
        { from: { x: 0, y: 0 }, to: { x: collarLength, y: 0 }, value: collarLength, label: "collar" },
      ],
      allowances,
      draftedBust: fitted.measurements.bust,
      fittedWaist: fitted.options.fittedWaist,
    },
  };
}
