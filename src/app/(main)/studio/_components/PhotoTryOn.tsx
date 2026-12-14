import { ImageUp } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { TryOnFailure, TryOnPhase } from "../_features/usePhotoTryOn";
import type { TryOnField } from "../_features/tryOnChanges";
import PanelSection from "./PanelSection";
import TryOnSteps from "./TryOnSteps";

export type PhotoTryOnProps = {
  phase: TryOnPhase;
  failure: TryOnFailure | null;
  changes: TryOnField[];
  start: (file: File) => void;
  retry: () => void;
  cancel: () => void;
};

/** Studio AI from a photo (shown beside the 3D by `PhotoReference`, with the details Uran does not draft): upload, then follow the try-on (read → dress the model → compare → pattern) until the pattern is drafted. */
export default function PhotoTryOn({ phase, failure, changes, start, retry, cancel }: PhotoTryOnProps) {
  const dictionary = useDictionary();
  const t = dictionary.tryOn;
  const isBusy = phase === "reading" || phase === "dressing" || phase === "checking";
  const failureText = failure && (failure.step === "shot" ? t.shotFailed : failure.step === "dress" ? t.dressFailed : dictionary.photo.errors[failure.code]);
  const result = changes.length === 0 ? t.matched : fillTemplate(t.changed, { fields: changes.map((field) => t.fields[field]).join(", ") });
  const button = "flex h-8 items-center justify-center rounded-full border border-line px-4 text-[12.5px] font-semibold text-ink hover:border-accent";

  return (
    <PanelSection title={t.title} hint={t.hint}>
      {phase !== "idle" && <TryOnSteps phase={phase} hasFailed={failure !== null} />}
      {phase === "dressing" && !failure && <p className="text-[12px] text-ink-3">{t.dressHint}</p>}
      {failureText && <p role="alert" className="text-[12.5px] text-bad">{failureText}</p>}
      {phase === "done" && <p aria-live="polite" className="text-[12.5px] text-ink-2">{result}</p>}
      <div className="flex flex-wrap gap-2">
        {failure && failure.code !== "decode" && phase !== "idle" && <button type="button" onClick={retry} className={button}>{t.retry}</button>}
        {phase !== "idle" && <button type="button" onClick={cancel} className={button}>{isBusy ? t.cancel : t.close}</button>}
        {!isBusy && (
          <label className="flex h-8 cursor-pointer items-center gap-2 rounded-full bg-accent px-4 text-[12.5px] font-semibold text-accent-ink transition focus-within:ring-2 focus-within:ring-accent-strong hover:brightness-105">
            <ImageUp className="size-4" aria-hidden />
            {phase === "done" ? t.another : t.upload}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) start(file);
              }}
            />
          </label>
        )}
      </div>
    </PanelSection>
  );
}
