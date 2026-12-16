import { NECKBAND_FINISHED_CM } from "@/lib/constants";
import type { PieceDraft } from "@/types/pattern";
import { draftStrip } from "./draftStrip";

/** The neckband's rule (D-45): the band is 85 % of the edge it is stretched onto. */
const RIB_RATIO = 0.85;

/**
 * Binding for one armhole of the sleeveless knit dress (D-45), cut twice: a strip folded lengthways, 85 % of the armhole (back
 * plus front) and as wide as the neckband, grain across it. It is stretched on flat before the sides are closed, back underarm
 * first, so its one notch (where the back armhole's share ends) meets the shoulder seam and the side seam crosses its ends.
 * TODO(pattern-maker): no binding method in docs/drafting/ (facings need ALD ch.8); the ratio is the studio neckband's.
 */
export function draftArmholeBand(backArmhole: number, frontArmhole: number): PieceDraft {
  const length = (backArmhole + frontArmhole) * RIB_RATIO;
  const strip = draftStrip("armholeBand", length, NECKBAND_FINISHED_CM, true);
  return { ...strip, cut: "pair", notches: [{ at: { x: backArmhole * RIB_RATIO, y: 0 }, angle: 0, count: 1 }] };
}
