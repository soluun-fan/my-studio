import { HEAD_GIRTH_CM } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern, YardageEstimate } from "@/types/pattern";
import { lengthValue } from "../_features/lengthValue";
import { patternChecks } from "../_features/patternChecks";
import { useStudioSettings } from "../_features/useStudioSettings";
import StatusCheck from "./StatusCheck";

type PatternChecksProps = { pattern: DraftedPattern; yardage: YardageEstimate; material: FabricId };

/**
 * The checks Pro mode's status bar held, as a list under the Print step's «Нарийвчилсан» (D-102): piece count, cap ease for the
 * chosen fabric, the rib band's share (knits) or the neck opening over the head (wovens), seams that match, and fabric needed.
 */
export default function PatternChecks({ pattern, yardage, material }: PatternChecksProps) {
  const t = useDictionary().studio.status, { units } = useStudioSettings();
  const checks = patternChecks(pattern, material);
  const unit = units === "in" ? t.inches : t.units, length = (cm: number, digits = 1) => lengthValue(cm, units, digits);
  const ease = `${checks.capEase >= 0 ? "+" : ""}${length(checks.capEase)}`;
  const range = { min: length(checks.easeRange.min), max: length(checks.easeRange.max) };
  const neck = { opening: length(checks.neckOpening), head: length(HEAD_GIRTH_CM, 0), unit };
  // Skirts and trousers have no neck, and the seam check compares shoulders and sides: both are for tees and dresses.
  const hasNeck = pattern.necklineLength > 0;
  // Added by the studio when the woven neck is smaller than the head (P2.2): said, so nobody wonders where it came from.
  const hasBackZip = pattern.pieces.some(({ id, outline }) => id === "back" && outline.some(({ edge }) => edge === "placket"));
  return (
    <ul className="space-y-2 text-[13px] leading-snug">
      <li className="text-ink">{fillTemplate(t.pieces, { count: pattern.pieces.length })}</li>
      {pattern.sleeveCapLength > 0 && (
        <li><StatusCheck level={checks.isCapEaseOk ? "ok" : "warn"}>{checks.isKnit ? fillTemplate(t.capEase, { ease, unit }) : fillTemplate(t.capEaseWoven, { ease, ...range, unit })}</StatusCheck></li>
      )}
      {hasNeck && checks.isKnit && (
        <li><StatusCheck level={checks.isBandOk ? "ok" : "warn"}>{fillTemplate(t.bandShare, { share: Math.round(checks.bandShare * 100), length: length(pattern.neckbandLength), unit })}</StatusCheck></li>
      )}
      {hasNeck && !checks.isKnit && checks.goesOverHead && (
        <li><StatusCheck level={checks.isNeckOpeningOk ? "ok" : "bad"}>{fillTemplate(hasBackZip ? t.neckZipped : checks.isNeckOpeningOk ? t.neckFits : t.neckTooSmall, neck)}</StatusCheck></li>
      )}
      {hasNeck && (
        <li><StatusCheck level={checks.isSeamOk ? "ok" : "warn"}>{checks.isSeamOk ? t.seamsMatch : fillTemplate(t.seamsDiffer, { gap: length(checks.seamGap), unit })}</StatusCheck></li>
      )}
      <li className="text-ink">{fillTemplate(t.fabric, { length: length(Math.ceil(yardage.lengthCm), 0), width: length(yardage.fabricWidthCm, 0), unit })}</li>
    </ul>
  );
}
