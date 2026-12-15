import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MarkerSettings } from "../_features/useMarkerLayout";

type MarkerSettingsFormProps = { settings: MarkerSettings; onChange: (patch: Partial<MarkerSettings>) => void };

/** Number fields keep to these limits, so a half-typed value never lays an impossible marker. */
const LIMITS = { widthCm: [30, 400], shrinkLengthPct: [0, 20], shrinkWidthPct: [0, 20] } as const;

/** The marker's fabric: usable width, shrinkage along and across the grain, and nap (or a one-way print). */
export default function MarkerSettingsForm({ settings, onChange }: MarkerSettingsFormProps) {
  const t = useDictionary().marker;
  const field = (key: keyof typeof LIMITS, label: string, step: number) => {
    const [min, max] = LIMITS[key];
    return (
      <label className="flex flex-col gap-1 text-[12px] text-ink-2">
        {label}
        <input
          type="number" min={min} max={max} step={step} value={settings[key]}
          onChange={(event) => {
            const value = event.currentTarget.valueAsNumber;
            if (Number.isFinite(value)) onChange({ [key]: Math.min(max, Math.max(min, value)) });
          }}
          className="h-8 rounded border border-line bg-surface-2 px-2 text-[13px] text-ink tabular-nums focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        />
      </label>
    );
  };
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {field("widthCm", t.width, 1)}
      {field("shrinkLengthPct", t.shrinkLength, 0.5)}
      {field("shrinkWidthPct", t.shrinkWidth, 0.5)}
      <label className="flex items-center gap-2 text-[12px] text-ink sm:col-span-3">
        <input type="checkbox" checked={settings.hasNap} onChange={(event) => onChange({ hasNap: event.currentTarget.checked })} className="accent-[var(--accent)]" />
        {t.nap}
      </label>
    </div>
  );
}
