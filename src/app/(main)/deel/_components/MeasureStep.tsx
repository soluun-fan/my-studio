"use client";

import type { FormEvent } from "react";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import type { DeelFit } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";
import { DEEL_FIELDS } from "../_features/deelFields";
import type { DeelFieldError, DeelFieldKey, DeelFormValues } from "../_features/readDeelForm";
import FitPicker from "./FitPicker";
import MeasureInput from "./MeasureInput";

type MeasureStepProps = {
  text: Dictionary["deelGenerator"];
  values: DeelFormValues;
  errors: Partial<Record<DeelFieldKey, DeelFieldError>>;
  fit: DeelFit;
  suggested: DeelFit | null;
  onChange: (key: DeelFieldKey, value: string) => void;
  onFit: (fit: DeelFit) => void;
  onExample: () => void;
  onBack: () => void;
  onSubmit: () => void;
};

/** Step 2: only the measurements the OYU draft uses, the fit, and a note on what is deliberately not asked. */
export default function MeasureStep({ text, values, errors, fit, suggested, onChange, onFit, onExample, onBack, onSubmit }: MeasureStepProps) {
  const t = text.measure;
  const hasErrors = Object.values(errors).some(Boolean);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  const field = (item: (typeof DEEL_FIELDS)[number]) => (
    <MeasureInput
      key={item.key}
      id={`deel-${item.key}`}
      label={t.fields[item.key].label}
      hint={t.fields[item.key].hint}
      value={values[item.key]}
      min={item.min}
      max={item.max}
      error={errors[item.key]}
      placeholder={item.required ? undefined : String(DEEL_DEMO_INPUT.options[item.key as "napeToWaist" | "waistToHip"])}
      text={t}
      onChange={(value) => onChange(item.key, value)}
    />
  );

  return (
    <form noValidate onSubmit={submit} className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[34px] leading-tight font-light text-ink">{t.title}</h2>
          <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">{t.lead}</p>
        </div>
        <button type="button" onClick={onExample} className="border-b border-ink-3 pb-0.5 text-[14px] text-ink-2 transition hover:border-gold hover:text-ink">
          {t.example}
        </button>
      </div>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">{DEEL_FIELDS.filter((item) => item.required).map(field)}</div>
      <div>
        <p className="mb-3 font-tech text-[11px] tracking-[0.1em] text-ink-3 uppercase">{t.optional}</p>
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">{DEEL_FIELDS.filter((item) => !item.required).map(field)}</div>
      </div>
      <FitPicker text={t} fit={fit} suggested={suggested} onPick={onFit} />
      <p className="rounded-xl border border-line bg-[#f7f3ea] px-4 py-3 text-[13px] leading-relaxed text-ink-2">{t.notUsed}</p>
      {hasErrors && (
        <p role="alert" className="text-[14px] text-accent">
          {t.fixErrors}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onBack} className="h-11 rounded-full border border-line-strong px-6 text-[14.5px] font-medium text-ink transition hover:border-ink">
          {t.back}
        </button>
        <button type="submit" className="h-11 rounded-full bg-ink px-7 text-[14.5px] font-medium text-paper transition hover:bg-accent">
          {t.submit} →
        </button>
      </div>
    </form>
  );
}
