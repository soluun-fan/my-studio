import { PersonStanding, UserRoundPen } from "lucide-react";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import { measurementOf } from "@/lib/pattern/measurementOf";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentKind, MeasurementKey, Measurements, Wearer } from "@/types/pattern";
import MeasurementSlider from "./MeasurementSlider";
import PanelSection from "./PanelSection";

type MeasurePanelProps = {
  kind: GarmentKind;
  measurements: Measurements;
  wearer: Wearer | null;
  onChange: (key: MeasurementKey, value: number) => void;
  onOpenDialog: () => void;
  /** Drafts the garment for the avatar's girths; missing when they already match. */
  onSizeToAvatar?: () => void;
};

/** The garment's own size: the body measurements its pattern is drafted for, apart from the avatar's. */
export default function MeasurePanel({ kind, measurements, wearer, onChange, onOpenDialog, onSizeToAvatar }: MeasurePanelProps) {
  const dictionary = useDictionary();
  const { measure: t, measurements: labels } = dictionary.studio;

  return (
    <PanelSection title={t.title} hint={t.hint}>
      <button type="button" onClick={onOpenDialog} className="flex w-full items-center justify-center gap-2 rounded-md border border-line-strong px-3 py-2 text-[13px] font-medium text-ink hover:bg-surface-2">
        <UserRoundPen className="size-4 text-accent-strong" aria-hidden />
        {dictionary.wizard.reopen}
      </button>
      {onSizeToAvatar && (
        <button type="button" onClick={onSizeToAvatar} className="flex w-full items-center justify-center gap-2 rounded-md border border-line-strong px-3 py-2 text-[13px] font-medium text-ink hover:bg-surface-2">
          <PersonStanding className="size-4 text-accent-strong" aria-hidden />
          {dictionary.avatar.sizeGarment}
        </button>
      )}
      {KIND_MEASUREMENT_FIELDS[kind].map((field) => (
        <MeasurementSlider
          key={field.key}
          id={`measure-${field.key}`}
          label={field.key === "chest" && wearer === "woman" ? labels.bust : labels[field.key]}
          value={measurementOf(measurements, field.key)}
          min={field.min}
          max={field.max}
          decreaseLabel={t.decrease}
          increaseLabel={t.increase}
          unit={t.unit}
          onChange={(value) => onChange(field.key, value)}
        />
      ))}
    </PanelSection>
  );
}
