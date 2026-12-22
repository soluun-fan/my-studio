import { draftBiasStrip } from "@/lib/pattern/draftBiasStrip";
import { finishPiece } from "@/lib/pattern/finishPiece";
import type { PatternPiece } from "@/types/pattern";

/** Buttons on the deel, as placed by `deelButtonMarks`: two on the collar, the neck, the underarm and two at the side. */
const BUTTONS = 6;
/** Each strip's two legs sewn onto the deel, cm: 5–6 each (DT9 p.28 Fig. 2.7: 50–60 mm), the middle of the range. */
const LEGS_CM = 2 * 5.5;
/** The loop's strip is cut longer than the button's, cm: DT9 p.28 gives 0.8–1. */
const LOOP_LONGER_CM = 0.9;
/** Cord the сампин knot takes, cm, and the strips' cut width: not in the books. DECISION(D-74), TODO(pattern-maker). */
const KNOT_CM = 15, CUT_WIDTH_CM = 2.5;

/**
 * The strips the deel's knot buttons and loops are made from (шилбэ, DT9 p.28): bias strips stitched into a cord (эмхэрдэх), one
 * knotted into a сампин button with its two legs left free (эр шилбэ), one folded into a loop (эм шилбэ), a pair per button.
 */
export function deelButtonStrips(): PatternPiece[] {
  const strip = (id: "deelButtonStrip" | "deelLoopStrip", length: number) => ({ ...finishPiece(draftBiasStrip(id, length, CUT_WIDTH_CM), 0), copies: BUTTONS });
  return [strip("deelButtonStrip", LEGS_CM + KNOT_CM), strip("deelLoopStrip", LEGS_CM + LOOP_LONGER_CM)];
}
