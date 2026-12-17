import { ArrowLeftRight } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { degreesOfFoldAngle } from "@/lib/sewing/degreesOfFoldAngle";
import { foldAngleOfDegrees } from "@/lib/sewing/foldAngleOfDegrees";
import type { SeamFold } from "@/types/garment";
import FoldNumberField from "./FoldNumberField";

type FoldFieldsProps = { fold: SeamFold; onChange: (fold: SeamFold) => void };

/** CLO's fold strength runs 0–20. */
const MOST_STRENGTH = 20;
const pill = (isOn: boolean) => `rounded-md border px-2 py-0.5 font-medium ${isOn ? "border-accent bg-accent text-accent-ink" : "border-line hover:bg-surface-2"}`;

/**
 * Fold angle (CLO's 0–360°, 180° flat), fold strength (0–20) and mode (D4): Uniform holds the angle all along, Variable fades it to
 * flat towards one end, which the swap button changes. UI only: `onChange` gets the fold as the solver reads it.
 */
export default function FoldFields({ fold, onChange }: FoldFieldsProps) {
  const t = useDictionary().folds;
  return (
    <div className="space-y-2">
      <FoldNumberField label={t.angle} value={degreesOfFoldAngle(fold.angle)} most={360} unit="°" onChange={(degrees) => onChange({ ...fold, angle: foldAngleOfDegrees(degrees) })} />
      <p className="text-[11px] leading-snug text-ink-3">{t.angleNote}</p>
      <FoldNumberField label={t.strength} value={Math.min(MOST_STRENGTH, Math.round(fold.strength))} most={MOST_STRENGTH} unit="" onChange={(strength) => onChange({ ...fold, strength })} />
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t.mode}>
        <span className="mr-1 text-ink-2">{t.mode}</span>
        <button type="button" aria-pressed={!fold.taper} onClick={() => onChange({ angle: fold.angle, strength: fold.strength })} className={pill(!fold.taper)}>{t.modes.uniform}</button>
        <button type="button" aria-pressed={Boolean(fold.taper)} onClick={() => onChange({ ...fold, taper: fold.taper ?? "start" })} className={pill(Boolean(fold.taper))}>{t.modes.variable}</button>
        {fold.taper && (
          <button type="button" aria-label={t.swap} title={t.swap} onClick={() => onChange({ ...fold, taper: fold.taper === "start" ? "end" : "start" })} className="rounded-md border border-line p-1 hover:bg-surface-2">
            <ArrowLeftRight className="size-3.5" aria-hidden />
          </button>
        )}
      </div>
      {fold.taper && <p className="text-[11px] leading-snug text-ink-3">{fillTemplate(t.variableNote, { end: t.ends[fold.taper] })}</p>}
    </div>
  );
}
