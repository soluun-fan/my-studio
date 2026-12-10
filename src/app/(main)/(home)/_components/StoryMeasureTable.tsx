import type { StoryMeasure } from "../_features/storyMeasures";

type StoryMeasureTableProps = { measures: StoryMeasure[]; rules: string[]; unit: string };

/** The quarter's lengths as drafted (cm), each with the rule it comes from. */
export default function StoryMeasureTable({ measures, rules, unit }: StoryMeasureTableProps) {
  return (
    <dl className="mt-6 max-w-[26rem] divide-y divide-line border-y border-line font-tech text-[12px]">
      {measures.map((measure, i) => (
        <div key={`${measure.from}${measure.to}`} className="grid grid-cols-[4rem_1fr] items-baseline gap-3 py-1.5 sm:grid-cols-[4.5rem_4.5rem_1fr] sm:py-2">
          <dt className="text-gold">
            {measure.from}–{measure.to}
          </dt>
          <dd className="text-ink tabular-nums">{measure.cm.toFixed(1)} {unit}</dd>
          <dd className="hidden text-ink-3 sm:block">{rules[i]}</dd>
        </div>
      ))}
    </dl>
  );
}
