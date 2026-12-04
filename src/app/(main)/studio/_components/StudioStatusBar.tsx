import { Layers, Ruler } from "lucide-react";
import StatusBar from "@/components/workspace/StatusBar";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { DraftedPattern, YardageEstimate } from "@/types/pattern";
import { patternChecks } from "../_features/patternChecks";
import StatusCheck from "./StatusCheck";

type StudioStatusBarProps = { pattern: DraftedPattern; yardage: YardageEstimate };

/** Tee studio status: piece count, the fit checks (cap ease, neckband share, seams that match) and fabric needed. */
export default function StudioStatusBar({ pattern, yardage }: StudioStatusBarProps) {
  const t = useDictionary().studio.status;
  const checks = patternChecks(pattern);
  return (
    <StatusBar>
      <span className="flex items-center gap-1.5">
        <Layers className="size-3.5" aria-hidden />
        {fillTemplate(t.pieces, { count: pattern.pieces.length })}
      </span>
      <StatusCheck isOk={checks.isCapEaseOk}>
        {fillTemplate(t.capEase, { ease: `${checks.capEase >= 0 ? "+" : ""}${checks.capEase.toFixed(1)}` })}
      </StatusCheck>
      <StatusCheck isOk={checks.isBandOk}>
        {fillTemplate(t.bandShare, { share: Math.round(checks.bandShare * 100), length: pattern.neckbandLength.toFixed(1) })}
      </StatusCheck>
      <StatusCheck isOk={checks.isSeamOk}>
        {checks.isSeamOk ? t.seamsMatch : fillTemplate(t.seamsDiffer, { gap: checks.seamGap.toFixed(1) })}
      </StatusCheck>
      <span className="flex items-center gap-1.5">
        <Ruler className="size-3.5" aria-hidden />
        {fillTemplate(t.fabric, { length: Math.ceil(yardage.lengthCm), width: yardage.fabricWidthCm })}
      </span>
      <span className="flex-1" />
      <span>{t.units}</span>
    </StatusBar>
  );
}
