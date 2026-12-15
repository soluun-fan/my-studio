import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MarkerSettings } from "../_features/useMarkerLayout";
import { useStudioSettings } from "../_features/useStudioSettings";

type MarkerSettingsFormProps = { settings: MarkerSettings; onChange: (patch: Partial<MarkerSettings>) => void };

/** Number fields keep to these limits, so a half-typed value never lays an impossible marker. The width is kept in cm. */
const LIMITS = { widthCm: [30, 400], shrinkLengthPct: [0, 20], shrinkWidthPct: [0, 20] } as const;
const CM_PER_INCH = 2.54;

/** The marker's fabric: usable width, shrinkage along and across the grain, and nap (or a one-way print). */
export default function MarkerSettingsForm({ settings, onChange }: MarkerSettingsFormProps) {
  const dictionary = useDictionary(), t = dictionary.marker, { units } = useStudioSettings();
  // The width is shown and typed in the studio's units (cm or in); the percentages are plain numbers.
  const scaleOf = (key: keyof typeof LIMITS) => (key === "widthCm" && units === "in" ? CM_PER_INCH : 1);
  const field = (key: keyof typeof LIMITS, label: string, step: number) => {
    const [min, max] = LIMITS[key], scale = scaleOf(key);
    return (
      <label className="flex flex-col gap-1 text-[12px] text-ink-2">
        {label}
        <input
          type="number" min={+(min / scale).toFixed(2)} max={+(max / scale).toFixed(2)} step={step} value={+(settings[key] / scale).toFixed(2)}
          onChange={(event) => {
            const value = event.currentTarget.valueAsNumber * scale;
            if (Number.isFinite(value)) onChange({ [key]: Math.min(max, Math.max(min, value)) });
          }}
          className="h-8 rounded border border-line bg-surface-2 px-2 text-[13px] text-ink tabular-nums focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        />
      </label>
    );
  };
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {field("widthCm", fillTemplate(t.width, { unit: dictionary.pattern.units[units] }), units === "in" ? 0.5 : 1)}
      {field("shrinkLengthPct", t.shrinkLength, 0.5)}
      {field("shrinkWidthPct", t.shrinkWidth, 0.5)}
      <label className="flex items-center gap-2 text-[12px] text-ink sm:col-span-3">
        <input type="checkbox" checked={settings.hasNap} onChange={(event) => onChange({ hasNap: event.currentTarget.checked })} className="accent-[var(--accent)]" />
        {t.nap}
      </label>
    </div>
  );
}
