"use client";

import type { Dictionary } from "@/types/i18n";
import { ADULT_DEEL_CONFIG } from "@/lib/deel/adultDeelConfig";
import type { AdultDeelMeasurements } from "@/lib/deel/adultDeelTypes";
import PanelSection from "./PanelSection";

type Props = {
  text: Dictionary["deel"];
  values: Record<keyof AdultDeelMeasurements, string>;
  onChange: (key: keyof AdultDeelMeasurements, value: string) => void;
  onBlur: (key: keyof AdultDeelMeasurements) => void;
};

export default function DeelMeasurementsPanel({ text, values, onChange, onBlur }: Props) {
  return (
    <PanelSection title={text.measurementsTitle} hint={text.note}>
      <div className="space-y-2.5">
        {ADULT_DEEL_CONFIG.fields.map((field) => {
          const label = text.fields[field.key];
          return (
            <div key={field.key}>
              <label htmlFor={`deel-${field.key}`} className="mb-1 block text-[12px] font-medium text-ink">{label.label}</label>
              <div className="flex items-center rounded-lg border border-line-strong bg-app px-3 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
                <input
                  id={`deel-${field.key}`}
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  inputMode="decimal"
                  value={values[field.key]}
                  onFocus={(event) => event.currentTarget.select()}
                  onChange={(event) => onChange(field.key, event.currentTarget.value)}
                  onBlur={() => onBlur(field.key)}
                  className="h-8 min-w-0 flex-1 bg-transparent text-[13px] tabular-nums text-ink outline-none"
                />
                <span className="text-[12px] text-ink-3">{text.units}</span>
              </div>
              <p className="mt-1 text-[10.5px] leading-snug text-ink-3">{label.hint}</p>
            </div>
          );
        })}
      </div>
    </PanelSection>
  );
}
