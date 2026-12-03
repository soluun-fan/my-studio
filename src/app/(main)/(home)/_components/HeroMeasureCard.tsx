import { Ruler } from "lucide-react";
import { MEASUREMENT_FIELDS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import type { Measurements } from "@/types/pattern";

type HeroMeasureCardProps = {
  measurements: Measurements;
  labels: Dictionary["studio"]["measurements"];
  title: string;
  unit: string;
};

/** Floating card beside the hero pattern: the measurements the sample tee was drafted from. */
export default function HeroMeasureCard({ measurements, labels, title, unit }: HeroMeasureCardProps) {
  return (
    <div className="w-[220px] rounded-lg border border-line bg-surface/95 p-3.5 shadow-[0_18px_40px_-18px_rgba(16,24,40,0.35)] backdrop-blur">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">
        <Ruler className="size-3.5 text-accent" aria-hidden />
        {title}
      </p>
      <dl className="mt-2.5 space-y-1.5">
        {MEASUREMENT_FIELDS.map(({ key }) => (
          <div key={key} className="flex items-baseline justify-between gap-3 text-[12.5px]">
            <dt className="text-ink-2">{labels[key]}</dt>
            <dd className="font-semibold text-ink tabular-nums">
              {measurements[key]} <span className="font-normal text-ink-3">{unit}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
