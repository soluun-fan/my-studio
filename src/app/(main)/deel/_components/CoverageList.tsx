import type { DeelPhotoReading } from "@/types/ai";
import type { Dictionary } from "@/types/i18n";
import { readingCoverage } from "../_features/readingCoverage";

type CoverageListProps = { reading: DeelPhotoReading; text: Dictionary["deelGenerator"]; features: Dictionary["deelFeature"] };

const CHIP = {
  covered: "border-[#b9cba8] bg-[#eef3e8] text-[#3d5a2a]",
  adjusted: "border-[#e0cc9f] bg-[#f6eedb] text-gold-ink",
  missing: "border-accent/30 bg-accent-soft text-accent",
  unclear: "border-line bg-[var(--paper-2)] text-ink-3",
} as const;
const STATUSES = ["covered", "adjusted", "missing"] as const;

/** What the AI read from the photo, as chips coloured by whether this pattern includes each feature. */
export default function CoverageList({ reading, text, features }: CoverageListProps) {
  const rows = readingCoverage(reading).filter((row) => row.status !== "unclear");
  const valueName = (field: (typeof rows)[number]["field"], value: string) => (features.values[field] as Record<string, string>)[value] ?? value;
  const colour = /^#[0-9a-f]{6}$/i.test(reading.primaryColor) ? reading.primaryColor : null;

  return (
    <section aria-label={text.coverage.title} className="rounded-2xl border border-line bg-[#f7f3ea] p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[14.5px] font-semibold text-ink">{text.coverage.title}</h3>
        <span className="font-tech text-[11px] tracking-[0.1em] text-ink-3 uppercase">{text.photo.confidence[reading.confidence]}</span>
      </div>
      {!reading.isDeel && <p className="mt-3 rounded-lg bg-accent-soft px-3 py-2 text-[13px] text-accent">{text.photo.notDeel}</p>}
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {colour && (
          <li className="flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[12.5px] text-ink">
            <span aria-hidden className="size-3 rounded-full border border-black/10" style={{ background: colour }} />
            {text.coverage.colour}
          </li>
        )}
        {rows.map((row) => (
          <li key={row.field} title={`${features.fields[row.field]} · ${text.coverage[row.status]}`} className={`rounded-full border px-2.5 py-1 text-[12.5px] ${CHIP[row.status]}`}>
            {row.values.map((value) => valueName(row.field, value)).join(", ")}
          </li>
        ))}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-ink-3">
        {STATUSES.map((status) => (
          <span key={status} className="flex items-center gap-1">
            <span aria-hidden className={`size-2 rounded-full border ${CHIP[status]}`} />
            {text.coverage[status]}
          </span>
        ))}
      </p>
    </section>
  );
}
