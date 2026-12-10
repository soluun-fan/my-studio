"use client";

import type { FormEvent } from "react";
import type { DeelFit } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";
import { DEEL_FIELDS } from "../_features/deelFields";
import type { DeelFieldError, DeelFieldKey, DeelFormValues } from "../_features/readDeelForm";
import FitPicker from "./FitPicker";
import MeasureInput from "./MeasureInput";

type MeasureFormProps = {
  text: Dictionary["deelGenerator"]["measure"];
  isFirst: boolean;
  values: DeelFormValues;
  errors: Partial<Record<DeelFieldKey, DeelFieldError>>;
  fit: DeelFit;
  suggested: DeelFit | null;
  canGenerate: boolean;
  generating: boolean;
  onChange: (key: DeelFieldKey, value: string) => void;
  onFit: (fit: DeelFit) => void;
  onExample: () => void;
  onSubmit: () => void;
};

/** The five measurements, the rest and the fit folded under "more", and the generate button (off until all five are typed). */
export default function MeasureForm({ text, isFirst, values, errors, fit, suggested, canGenerate, generating, onChange, onFit, onExample, onSubmit }: MeasureFormProps) {
  const hasErrors = Object.values(errors).some(Boolean);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (canGenerate && !generating) onSubmit();
  };
  const field = (item: (typeof DEEL_FIELDS)[number]) => (
    <MeasureInput
      key={item.key}
      id={`deel-${item.key}`}
      label={text.fields[item.key].label}
      hint={text.fields[item.key].hint}
      value={values[item.key]}
      min={item.min}
      max={item.max}
      error={errors[item.key]}
      placeholder={item.fallback === null ? undefined : String(item.fallback)}
      text={text}
      onChange={(value) => onChange(item.key, value)}
    />
  );

  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-[18px] font-semibold text-ink">{text.title}</h2>
        <button type="button" onClick={onExample} className="border-b border-ink-3 pb-0.5 text-[13px] text-ink-2 transition hover:border-gold hover:text-ink">
          {text.example}
        </button>
      </div>
      {isFirst && <p className="rounded-xl border border-gold bg-[#efe3c8] px-4 py-3 text-[13.5px] leading-relaxed text-gold-ink">{text.measureFirst}</p>}
      <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">{DEEL_FIELDS.filter((item) => item.required).map(field)}</div>
      <details className="rounded-2xl border border-line bg-[#fbf8f2] px-4 py-3">
        <summary className="cursor-pointer text-[14.5px] font-medium text-ink">{text.more}</summary>
        <p className="mt-2 text-[12.5px] text-ink-3">{text.moreHint}</p>
        <div className="mt-4 grid gap-x-4 gap-y-4 sm:grid-cols-2">{DEEL_FIELDS.filter((item) => !item.required).map(field)}</div>
        <div className="mt-5">
          <FitPicker text={text} fit={fit} suggested={suggested} onPick={onFit} />
        </div>
      </details>
      {hasErrors && (
        <p role="alert" className="text-[14px] text-accent">
          {text.fixErrors}
        </p>
      )}
      <button
        type="submit"
        disabled={!canGenerate || generating}
        aria-busy={generating}
        className="flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-7 text-[15px] font-medium text-paper transition hover:bg-accent disabled:cursor-not-allowed disabled:bg-ink/35"
      >
        {generating && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-paper border-t-transparent" />}
        {generating ? text.generating : text.submit}
      </button>
      {!canGenerate && <p className="-mt-2 text-center text-[12.5px] text-ink-3">{text.needRequired}</p>}
    </form>
  );
}
