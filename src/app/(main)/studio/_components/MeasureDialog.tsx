"use client";

import { X } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { BodyProfile, Measurements } from "@/types/pattern";
import { useFocusOnMount } from "../_features/useFocusOnMount";
import { useMeasureWizard } from "../_features/useMeasureWizard";
import MeasureFieldList from "./MeasureFieldList";
import WearerStep from "./WearerStep";

type MeasureDialogProps = {
  profile: BodyProfile | null;
  measurements: Measurements;
  onFinish: (result: { profile: BodyProfile; measurements: Measurements }) => void;
  onSkip: () => void;
};

/** "Who is it for, then measure" dialog shown when entering the studio: wearer → body girths → garment lengths. */
export default function MeasureDialog({ profile, measurements, onFinish, onSkip }: MeasureDialogProps) {
  const t = useDictionary().wizard;
  const wizard = useMeasureWizard({ profile, measurements }, onFinish);
  const focusPanel = useFocusOnMount<HTMLDivElement>();
  const title = wizard.step === "wearer" ? t.wearer.title : wizard.step === "body" ? t.body.title : t.lengths.title;
  const stepLabel = fillTemplate(t.stepOf, { step: wizard.stepIndex + 1, count: wizard.stepCount });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4">
      <div
        ref={focusPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="measure-dialog-title"
        tabIndex={-1}
        onKeyDown={(event) => event.key === "Escape" && onSkip()}
        className="flex max-h-[94dvh] w-full max-w-lg flex-col rounded-t-2xl border border-line bg-surface shadow-float outline-none sm:rounded-2xl"
      >
        <header className="flex items-center gap-3 px-5 pt-4 pb-2">
          <div className="flex gap-1.5" role="img" aria-label={stepLabel}>
            {Array.from({ length: wizard.stepCount }, (_, index) => (
              <span key={index} className={`h-1.5 rounded-full transition-all ${index === wizard.stepIndex ? "w-6 bg-accent" : index < wizard.stepIndex ? "w-1.5 bg-accent" : "w-1.5 bg-line-strong"}`} />
            ))}
          </div>
          <span aria-hidden="true" className="text-[12px] font-medium tabular-nums text-ink-3">{stepLabel}</span>
          <span className="flex-1" />
          <button type="button" onClick={onSkip} aria-label={t.close} className="rounded-md p-1.5 text-ink-3 hover:bg-surface-2 hover:text-ink">
            <X className="size-5" aria-hidden />
          </button>
        </header>
        <h2 id="measure-dialog-title" className="px-5 text-[20px] font-semibold tracking-tight text-ink">{title}</h2>
        {wizard.step === "wearer" && (
          <p className="px-5 pt-1 text-[13px] leading-relaxed text-ink-2">{t.wearer.intro}</p>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {wizard.step === "wearer" || !wizard.wearer ? (
            <WearerStep value={wizard.wearer} text={t.wearer} onChoose={wizard.chooseWearer} />
          ) : (
            <MeasureFieldList
              wearer={wizard.wearer}
              fields={wizard.fields}
              answers={wizard.answers}
              activeId={wizard.activeId}
              errorIds={wizard.errorIds}
              tip={wizard.step === "lengths" ? t.lengths.tip : null}
              text={t}
              onAnswer={wizard.setAnswer}
              onFocusField={wizard.focusField}
            />
          )}
        </div>

        <footer className="flex items-center gap-3 border-t border-line px-5 py-3">
          <button
            type="button"
            onClick={wizard.canGoBack ? wizard.back : onSkip}
            className="h-10 rounded-md px-3 text-[14px] font-medium text-ink-2 hover:bg-surface-2"
          >
            {wizard.canGoBack ? t.back : t.skip}
          </button>
          <span className="flex-1" />
          <button
            type="button"
            onClick={wizard.next}
            disabled={!wizard.wearer}
            className="h-10 rounded-md bg-accent px-6 text-[14px] font-semibold text-accent-ink hover:brightness-110 disabled:opacity-40"
          >
            {wizard.step === "lengths" ? t.done : t.next}
          </button>
        </footer>
      </div>
    </div>
  );
}
