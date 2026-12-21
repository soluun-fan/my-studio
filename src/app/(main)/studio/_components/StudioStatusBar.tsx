import { Layers, Ruler } from "lucide-react";
import { lengthValue } from "../_features/lengthValue";
import { useStudioSettings } from "../_features/useStudioSettings";
import StatusBar from "@/components/workspace/StatusBar";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { HEAD_GIRTH_CM } from "@/lib/constants";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern, YardageEstimate } from "@/types/pattern";
import { patternChecks } from "../_features/patternChecks";
import MarkerWindow from "./MarkerWindow";
import StatusCheck from "./StatusCheck";

type StudioStatusBarProps = { pattern: DraftedPattern; yardage: YardageEstimate; material: FabricId };

/**
 * Studio status: piece count, the fit checks for the chosen fabric (cap ease; rib band share for knits, neck opening
 * over the head for wovens; seams that match) and fabric needed; the marker window (2D Pattern ▸ Marker) is kept here.
 */
export default function StudioStatusBar({ pattern, yardage, material }: StudioStatusBarProps) {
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
    <StatusBar>
      <span className="flex items-center gap-1.5">
        <Layers className="size-3.5" aria-hidden />
        {fillTemplate(t.pieces, { count: pattern.pieces.length })}
      </span>
      {pattern.sleeveCapLength > 0 && (
        <StatusCheck level={checks.isCapEaseOk ? "ok" : "warn"}>
          {checks.isKnit ? fillTemplate(t.capEase, { ease, unit }) : fillTemplate(t.capEaseWoven, { ease, ...range, unit })}
        </StatusCheck>
      )}
      {hasNeck && checks.isKnit && (
        <StatusCheck level={checks.isBandOk ? "ok" : "warn"}>
          {fillTemplate(t.bandShare, { share: Math.round(checks.bandShare * 100), length: length(pattern.neckbandLength), unit })}
        </StatusCheck>
      )}
      {hasNeck && !checks.isKnit && checks.goesOverHead && (
        <StatusCheck level={checks.isNeckOpeningOk ? "ok" : "bad"}>
          {fillTemplate(hasBackZip ? t.neckZipped : checks.isNeckOpeningOk ? t.neckFits : t.neckTooSmall, neck)}
        </StatusCheck>
      )}
      {hasNeck && (
        <StatusCheck level={checks.isSeamOk ? "ok" : "warn"}>
          {checks.isSeamOk ? t.seamsMatch : fillTemplate(t.seamsDiffer, { gap: length(checks.seamGap), unit })}
        </StatusCheck>
      )}
      <span className="flex items-center gap-1.5">
        <Ruler className="size-3.5" aria-hidden />
        {fillTemplate(t.fabric, { length: length(Math.ceil(yardage.lengthCm), 0), width: length(yardage.fabricWidthCm, 0), unit })}
      </span>
      <span className="flex-1" />
      <span>{unit}</span>
      <MarkerWindow pieces={pattern.pieces} material={material} />
    </StatusBar>
  );
}
