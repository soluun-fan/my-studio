import { UserRoundPen } from "lucide-react";
import { MEASUREMENT_FIELDS } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MeasurementKey, Measurements, Wearer } from "@/types/pattern";
import MeasurementSlider from "./MeasurementSlider";
import PanelSection from "./PanelSection";

type MeasurePanelProps = {
  measurements: Measurements;
  wearer: Wearer | null;
  onChange: (key: MeasurementKey, value: number) => void;
  onOpenDialog: () => void;
};

export default function MeasurePanel({ measurements, wearer, onChange, onOpenDialog }: MeasurePanelProps) {
  const dictionary = useDictionary();
  const { measure: t, measurements: labels } = dictionary.studio;

  return (
    <PanelSection title={t.title} hint={t.hint}>
      <button type="button" onClick={onOpenDialog} className="flex w-full items-center justify-center gap-2 rounded-md border border-line-strong px-3 py-2 text-[13px] font-medium text-ink hover:bg-surface-2">
        <UserRoundPen className="size-4 text-accent" aria-hidden />
        {dictionary.wizard.reopen}
      </button>
      {MEASUREMENT_FIELDS.map((field) => (
        <MeasurementSlider
          key={field.key}
          id={`measure-${field.key}`}
          label={field.key === "chest" && wearer === "woman" ? labels.bust : labels[field.key]}
          value={measurements[field.key]}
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
