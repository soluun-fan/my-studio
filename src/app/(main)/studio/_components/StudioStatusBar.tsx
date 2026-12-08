import { CircleCheck, Layers, Ruler, TriangleAlert } from "lucide-react";
import StatusBar from "@/components/workspace/StatusBar";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { DraftedPattern, YardageEstimate } from "@/types/pattern";

type StudioStatusBarProps = { pattern: DraftedPattern; yardage: YardageEstimate };

/** Tee studio status: piece count, sleeve cap ease (green inside the drafting target) and fabric needed. */
export default function StudioStatusBar({ pattern, yardage }: StudioStatusBarProps) {
  const t = useDictionary().studio.status;
  const ease = pattern.sleeveCapLength - pattern.armholeLength;
  const isEaseOk = ease >= 0 && ease <= 2;
  return (
    <StatusBar>
      <span className="flex items-center gap-1.5">
        <Layers className="size-3.5" aria-hidden />
        {fillTemplate(t.pieces, { count: pattern.pieces.length })}
      </span>
      {pattern.sleeveCapLength > 0 && (
        <span className={`flex items-center gap-1.5 ${isEaseOk ? "text-ok" : "text-warn"}`}>
          {isEaseOk ? <CircleCheck className="size-3.5" aria-hidden /> : <TriangleAlert className="size-3.5" aria-hidden />}
          {fillTemplate(t.capEase, { ease: `${ease >= 0 ? "+" : ""}${ease.toFixed(1)}` })}
        </span>
      )}
      <span className="flex items-center gap-1.5">
        <Ruler className="size-3.5" aria-hidden />
        {fillTemplate(t.fabric, { length: Math.ceil(yardage.lengthCm), width: yardage.fabricWidthCm })}
      </span>
      <span className="flex-1" />
      <span>{t.units}</span>
    </StatusBar>
  );
}
