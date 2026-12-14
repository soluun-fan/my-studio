import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import MeasurementSlider from "./MeasurementSlider";

type AvatarDetailSliderProps = {
  id: string;
  label: string;
  min: number;
  max: number;
  /** The value the avatar was given, or undefined when it is left at usual. */
  pinned: number | undefined;
  /** What a tape reads on the avatar now, or undefined until it is made. `isCurrent`: the reading is of this very avatar. */
  measured: number | undefined;
  isCurrent: boolean;
  onChange: (value: number | undefined) => void;
};

/**
 * One avatar measurement that may be left to the body's usual shape: shows what the avatar measures until it is set, then the value set,
 * with a way back to usual, and what the avatar really reads when the body cannot quite reach it.
 */
export default function AvatarDetailSlider({ id, label, min, max, pinned, measured, isCurrent, onChange }: AvatarDetailSliderProps) {
  const { avatar: t, studio: { measure } } = useDictionary();
  const usual = measured === undefined ? undefined : Math.min(max, Math.max(min, Math.round(measured * 2) / 2));
  const value = pinned ?? usual;
  const isShort = pinned !== undefined && measured !== undefined && isCurrent && Math.abs(measured - pinned) > 0.5;
  if (value === undefined) return <p className="text-[13px] font-semibold text-ink">{label} <span className="font-normal text-ink-3">…</span></p>;
  return (
    <div>
      <MeasurementSlider id={id} label={label} value={value} min={min} max={max} decreaseLabel={measure.decrease} increaseLabel={measure.increase} unit={measure.unit} onChange={onChange} />
      <div className="mt-0.5 flex items-start justify-between gap-2 text-[12px]">
        {pinned === undefined ? (
          <span className="text-ink-3">{t.usual}</span>
        ) : (
          <button type="button" onClick={() => onChange(undefined)} className="text-accent-strong hover:underline">{t.backToUsual}</button>
        )}
        {isShort && measured !== undefined && <span className="text-right text-warn">{fillTemplate(t.reads, { value: measured.toFixed(1) })}</span>}
      </div>
    </div>
  );
}
