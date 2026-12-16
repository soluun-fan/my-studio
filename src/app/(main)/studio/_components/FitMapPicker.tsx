import { Thermometer } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FitMap, FitReading } from "@/types/garment3d";

type FitMapPickerProps = { map: FitMap | null; reading: FitReading | null; isLive: boolean; onChange: (map: FitMap | null) => void };

const MAPS: FitMap[] = ["stretch", "limit", "pressure"];

/** Turns the fit maps on and off, picks one, shows the key to its colours and what was read where the cloth was clicked. */
export default function FitMapPicker({ map, reading, isLive, onChange }: FitMapPickerProps) {
  const t = useDictionary().studio3d.fitMap;
  const button = (isOn: boolean) => `flex h-9 items-center gap-2 rounded-md border px-3 text-[12px] font-semibold backdrop-blur transition ${
    isOn ? "border-accent bg-accent text-accent-ink" : "border-line bg-surface/90 text-ink hover:bg-surface-2"}`;
  const shown = reading && {
    stretch: (reading.stretch * 100).toFixed(1), limit: Math.round(reading.limit * 100).toString(), pressure: Math.round(reading.pressure).toString(),
  };
  return (
    <div className="absolute top-16 left-3 z-10 flex flex-col items-start gap-2 max-md:top-auto max-md:right-2 max-md:bottom-[3.75rem] max-md:left-auto max-md:flex-col-reverse max-md:items-end">
      <button type="button" onClick={() => onChange(map ? null : "stretch")} aria-pressed={map !== null} title={t.title} className={`${button(map !== null)} max-md:size-11 max-md:justify-center max-md:px-0`}>
        <Thermometer className="size-4" aria-hidden />
        <span className="max-md:sr-only">{t.title}</span>
      </button>
      {map && (
        <div className="w-60 rounded-md max-md:w-56 border border-line bg-surface/90 p-2.5 text-[12px] text-ink-2 backdrop-blur">
          <div role="radiogroup" aria-label={t.title} className="mb-2 flex gap-1">
            {MAPS.map((each) => (
              <button key={each} type="button" role="radio" aria-checked={each === map} onClick={() => onChange(each)}
                className={`flex-1 rounded px-1.5 py-1 text-[11.5px] font-semibold ${each === map ? "bg-ink text-surface" : "bg-surface-2 text-ink hover:bg-surface-3"}`}>
                {t.maps[each]}
              </button>
            ))}
          </div>
          <div className="tightness-ramp h-2 rounded-full border border-line" />
          <p className="mt-1.5 flex justify-between font-medium text-ink"><span>{t.low[map]}</span><span>{t.high[map]}</span></p>
          <p className="mt-1.5 leading-snug">{isLive ? t.liveStretchOnly : t.hint[map]}</p>
          {!isLive && (
            <p className="mt-1.5 leading-snug font-medium text-ink" aria-live="polite">
              {shown ? t.reading.replace("{stretch}", shown.stretch).replace("{limit}", shown.limit).replace("{pressure}", shown.pressure) : t.clickToRead}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
