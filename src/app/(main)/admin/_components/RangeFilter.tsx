import Link from "next/link";
import { JOURNEY_RANGES } from "@/lib/journey/journeyRanges";
import type { Dictionary } from "@/types/i18n";
import type { JourneyRange } from "@/types/journey";

type RangeFilterProps = { range: JourneyRange; text: Dictionary["analytics"] };

/** The analytics' title and date filter; each choice is a link, so a filtered dashboard can be bookmarked. */
export default function RangeFilter({ range, text }: RangeFilterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-[18px] font-semibold tracking-tight">{text.title}</h2>
      <nav aria-label={text.rangeLabel} className="flex rounded-md border border-line bg-surface p-0.5">
        {JOURNEY_RANGES.map((each) => (
          <Link
            key={each} href={`/admin?range=${each}`} scroll={false} aria-current={each === range ? "page" : undefined}
            className={`flex h-8 items-center rounded px-3 text-[13px] font-medium transition ${each === range ? "bg-accent text-accent-ink" : "text-ink-2 hover:text-ink"}`}
          >
            {text.ranges[each]}
          </Link>
        ))}
      </nav>
    </div>
  );
}
