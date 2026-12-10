import type { DeelPhotoReading } from "@/types/ai";
import type { Dictionary } from "@/types/i18n";
import { readingCoverage } from "../_features/readingCoverage";

type CoverageListProps = { reading: DeelPhotoReading; text: Dictionary["deelGenerator"]; features: Dictionary["deelFeature"] };

const BADGE = {
  covered: "bg-[#dfe7d6] text-[#3d5a2a]",
  adjusted: "bg-[#efe3c8] text-gold-ink",
  missing: "bg-accent-soft text-accent",
  unclear: "bg-[var(--paper-2)] text-ink-3",
} as const;

/** What Claude read from the photo, feature by feature, and whether this pattern includes it. */
export default function CoverageList({ reading, text, features }: CoverageListProps) {
  const rows = readingCoverage(reading);
  const valueName = (field: (typeof rows)[number]["field"], value: string) =>
    (features.values[field] as Record<string, string>)[value] ?? value;

  return (
    <section aria-label={text.coverage.title} className="rounded-2xl border border-line bg-[#f7f3ea] p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[15px] font-semibold text-ink">{text.coverage.title}</h3>
        <span className="font-tech text-[11px] tracking-[0.1em] text-ink-3 uppercase">{text.photo.confidence[reading.confidence]}</span>
      </div>
      {reading.summaryMn && <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{reading.summaryMn}</p>}
      {!reading.isDeel && <p className="mt-3 rounded-lg bg-accent-soft px-3 py-2 text-[13.5px] text-accent">{text.photo.notDeel}</p>}
      <dl className="mt-4 divide-y divide-line">
        {rows.map((row) => (
          <div key={row.field} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
            <dt className="text-[13.5px] text-ink-2">{features.fields[row.field]}</dt>
            <dd className="flex items-center gap-2 text-[13.5px] text-ink">
              {row.values.map((value) => valueName(row.field, value)).join(", ")}
              <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-medium ${BADGE[row.status]}`}>{text.coverage[row.status]}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[12.5px] leading-relaxed text-ink-3">{text.coverage.note}</p>
    </section>
  );
}
