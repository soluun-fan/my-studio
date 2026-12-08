import type { ChartMeasurements } from "@/types/dress";
import type { Dictionary } from "@/types/i18n";

type MeasurementListProps = { measurementsCm: ChartMeasurements; text: Dictionary["dress"]["measurements"] };

/** The block inputs in cm (the UI shows cm; the engine works in mm). */
export default function MeasurementList({ measurementsCm, text }: MeasurementListProps) {
  const keys = Object.keys(text.names) as (keyof typeof text.names)[];

  return (
    <section>
      <h3 className="mb-3 text-[12px] font-semibold text-ink">{text.title}</h3>
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-[12px] tabular-nums">
        {keys.map((key) => (
          <div key={key} className="contents">
            <dt className="text-ink-2">{text.names[key]}</dt>
            <dd className="text-right">
              {measurementsCm[key]} {text.unit}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
