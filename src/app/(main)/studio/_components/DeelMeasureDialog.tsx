"use client";

import { CircleHelp } from "lucide-react";
import type { FormEvent } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DeelMeasurementsCm } from "@/types/deel";
import { useFocusOnMount } from "../_features/useFocusOnMount";
import { DEEL_MEASURE_FIELDS } from "../_features/deelMeasureFields";
import { useDeelMeasureForm } from "../_features/useDeelMeasureForm";

type DeelMeasureDialogProps = {
  /** Whether a photo was read: the lead then says the photo shows a deel. */
  hasPhoto: boolean;
  onHelp: () => void;
  onDone: (answer: { height: number; measurements: Partial<DeelMeasurementsCm> }) => void;
};

/** Shown when a deel photo opens the studio: the wearer's five measurements, asked before the pattern is drafted from them. */
export default function DeelMeasureDialog({ hasPhoto, onHelp, onDone }: DeelMeasureDialogProps) {
  const dictionary = useDictionary();
  const text = dictionary.deel;
  const t = text.measureDialog;
  const form = useDeelMeasureForm();
  const focusPanel = useFocusOnMount<HTMLDivElement>();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (form.result) onDone(form.result);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4">
      <div
        ref={focusPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="deel-measure-title"
        tabIndex={-1}
        className="w-full max-w-lg rounded-t-2xl border border-line bg-surface p-5 shadow-float outline-none sm:rounded-2xl"
      >
        <h2 id="deel-measure-title" className="text-[20px] font-semibold tracking-tight text-ink">
          {t.title}
        </h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{hasPhoto ? t.lead : t.leadNoPhoto}</p>
        <button
          type="button"
          onClick={onHelp}
          className="mt-2 inline-flex items-center gap-1.5 rounded-md text-[13.5px] font-semibold text-accent-strong underline-offset-2 hover:underline"
        >
          <CircleHelp aria-hidden className="size-4" strokeWidth={1.8} />
          {dictionary.deelGuide.help}
        </button>
        <form noValidate onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
          {DEEL_MEASURE_FIELDS.map((field) => {
            const label = field.key === "height" ? t.height : text.fields[field.key];
            const isWrong = form.isWrong(field);
            return (
              <label key={field.key} className="block">
                <span className="flex items-baseline justify-between text-[13px] font-medium text-ink">
                  {label.label}
                  <span className="text-[11px] font-normal text-ink-3">
                    {field.min}–{field.max} {text.unit}
                  </span>
                </span>
                <span className="relative mt-1 block">
                  <input
                    inputMode="decimal"
                    autoComplete="off"
                    value={form.typed[field.key]}
                    aria-invalid={isWrong}
                    onChange={(event) => form.type(field.key, event.target.value)}
                    className="h-10 w-full rounded-lg border border-line-strong bg-surface-2 px-3 pr-10 text-[15px] text-ink tabular-nums outline-none focus:border-accent aria-[invalid=true]:border-bad"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[12px] text-ink-3">{text.unit}</span>
                </span>
                <span className={`mt-0.5 block text-[11.5px] leading-snug ${isWrong ? "text-bad" : "text-ink-3"}`}>
                  {isWrong ? fillTemplate("{min}–{max}", field) + ` ${text.unit}` : label.hint}
                </span>
              </label>
            );
          })}
          <p className="text-[11.5px] leading-snug text-ink-3 sm:col-span-2">{t.later}</p>
          <button
            type="submit"
            disabled={!form.result}
            className="h-11 rounded-lg bg-accent text-[14.5px] font-semibold text-accent-ink transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-2"
          >
            {t.submit}
          </button>
          {!form.result && <p className="-mt-1 text-center text-[12px] text-ink-3 sm:col-span-2">{t.needAll}</p>}
        </form>
      </div>
    </div>
  );
}
