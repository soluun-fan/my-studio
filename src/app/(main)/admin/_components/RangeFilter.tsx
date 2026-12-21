import Link from "next/link";
import { JOURNEY_RANGES } from "@/lib/journey/journeyRanges";
import type { Dictionary } from "@/types/i18n";
import { adminHref } from "../_features/adminHref";
import type { AdminQuery } from "../_features/readAdminQuery";

type RangeFilterProps = { query: AdminQuery; text: Dictionary["analytics"] };

/** The analytics' dates; each choice is a link, so a filtered dashboard can be bookmarked and the member search is kept. */
export default function RangeFilter({ query, text }: RangeFilterProps) {
  return (
    <nav aria-label={text.rangeLabel} className="flex rounded-md border border-line bg-surface p-0.5">
      {JOURNEY_RANGES.map((range) => (
        <Link
          key={range} href={adminHref({ ...query, range }, "analytics")} scroll={false} aria-current={range === query.range ? "page" : undefined}
          className={`flex h-8 items-center rounded px-3 text-[13px] font-medium transition ${range === query.range ? "bg-accent text-accent-ink" : "text-ink-2 hover:text-ink"}`}
        >
          {text.ranges[range]}
        </Link>
      ))}
    </nav>
  );
}
