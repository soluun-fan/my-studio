import { Ruler } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { GarmentKind, MeasurementKey, Wearer, WizardField, WizardFieldId } from "@/types/pattern";
import BodyFigure from "./BodyFigure";
import MeasureField from "./MeasureField";

type MeasureFieldListProps = {
  wearer: Wearer;
  /** The garment being made: its length question is named for it and its outline drawn on the figure (D-105). */
  kind: GarmentKind;
  fields: WizardField[];
  answers: Record<MeasurementKey, string>;
  activeId: WizardFieldId | null;
  errorIds: WizardFieldId[];
  tip: string | null;
  text: Dictionary["wizard"];
  onAnswer: (key: MeasurementKey, text: string) => void;
  onFocusField: (id: WizardFieldId) => void;
};

/** Figure with numbered lines beside numbered boxes; one short "where to measure" line for the box being filled. */
export default function MeasureFieldList({ wearer, kind, fields, answers, activeId, errorIds, tip, text, onAnswer, onFocusField }: MeasureFieldListProps) {
  const textOf = (id: WizardFieldId) => (id === "length" ? text.garmentLength[kind] : text.fields[id]);
  const where = activeId ? textOf(activeId).where : null;
  return (
    <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-4 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-6">
      <BodyFigure wearer={wearer} kind={kind} lineIds={fields.map((field) => field.id)} activeId={activeId} className="w-full" />
      <div className="space-y-2.5">
        {fields.map((field, index) => (
          <MeasureField
            key={field.id}
            field={field}
            number={index + 1}
            label={textOf(field.id).label}
            value={answers[field.key]}
            unit={text.unit}
            isActive={field.id === activeId}
            error={errorIds.includes(field.id) ? fillTemplate(text.invalid, { min: field.min, max: field.max }) : null}
            autoFocus={index === 0}
            onChange={(value) => onAnswer(field.key, value)}
            onFocus={() => onFocusField(field.id)}
          />
        ))}
        {where && (
          <p aria-live="polite" className="flex items-start gap-2 pt-1 text-[13px] leading-snug text-ink-2">
            <Ruler className="mt-0.5 size-4 shrink-0 text-accent-strong" aria-hidden />
            {where}
          </p>
        )}
        {tip && <p className="text-[12.5px] text-ink-3">{tip}</p>}
      </div>
    </div>
  );
}
