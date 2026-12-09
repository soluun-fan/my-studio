import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";

const STEPS = 16;

const arc = (rx: number, ry: number, centreY: number, from: number, to: number): Point[] =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const angle = from + ((to - from) * i) / STEPS;
    return { x: rx * Math.cos(angle), y: centreY + ry * Math.sin(angle) };
  });

/**
 * The neck hole on the quarter block (A = (0, 0), x to the side, y down), in mm.
 * Front depth A–З = neck ÷ π − 2 cm (OYU 7:38–8:12); back 0.5 cm above the fold (OYU 10:59); the round is halved on
 * its height and is 0.5 cm narrower than tall (OYU 11:12–11:35); the inner front panel is 1 cm lower (OYU 11:50–12:40).
 * The round is drawn as an ellipse through those four points. DECISION(D-26), TODO(pattern-maker).
 */
export function deelNeck(neckCm: number) {
  const frontDepth = (neckCm * 10) / Math.PI - DEEL_RULES.neckDepthReduction;
  const height = frontDepth + DEEL_RULES.backNeckScoop;
  const centreY = (frontDepth - DEEL_RULES.backNeckScoop) / 2;
  const ry = height / 2;
  const rx = ry - DEEL_RULES.neckNarrowing / 2;
  const onFold = Math.asin(-centreY / ry);
  return {
    frontDepth,
    /** From the shoulder fold down to З on the centre line. */
    front: arc(rx, ry, centreY, onFold, Math.PI / 2),
    /** From the top of the back neck (centre) down to the shoulder fold. */
    back: arc(rx, ry, centreY, -Math.PI / 2, onFold),
    /** Inner front panel: from the widest point down to 1 cm below З. */
    inner: arc(rx, ry + DEEL_RULES.innerNeckDrop, centreY, 0, Math.PI / 2),
  };
}
