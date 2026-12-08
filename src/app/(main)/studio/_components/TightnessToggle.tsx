import { Thermometer } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type TightnessToggleProps = { isShown: boolean; onToggle: () => void };

/** Shows where the garment is tight, with the key to its colours. */
export default function TightnessToggle({ isShown, onToggle }: TightnessToggleProps) {
  const t = useDictionary().studio.viewer;
  return (
    <div className="absolute top-16 left-3 z-10 flex flex-col items-start gap-2">
      <button type="button" onClick={onToggle} aria-pressed={isShown}
        className={`flex h-9 items-center gap-2 rounded-md border px-3 text-[12px] font-semibold backdrop-blur transition ${
          isShown ? "border-accent bg-accent text-accent-ink" : "border-line bg-surface/90 text-ink hover:bg-surface-2"
        }`}>
        <Thermometer className="size-4" aria-hidden />
        {t.tightness}
      </button>
      {isShown && (
        <div className="w-44 rounded-md border border-line bg-surface/90 p-2.5 text-[12px] text-ink-2 backdrop-blur">
          <div className="tightness-ramp h-2 rounded-full border border-line" />
          <p className="mt-1.5 flex justify-between font-medium text-ink"><span>{t.tightnessLow}</span><span>{t.tightnessHigh}</span></p>
          <p className="mt-1.5 leading-snug">{t.tightnessHint}</p>
        </div>
      )}
    </div>
  );
}
