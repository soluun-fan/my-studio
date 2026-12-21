import type { JourneyTotals } from "@/types/analytics";
import type { Dictionary, Locale } from "@/types/i18n";
import { formatShare } from "../_features/formatShare";

type JourneyStatsProps = {
  totals: JourneyTotals; registered: number | null; isAllTime: boolean; text: Dictionary["analytics"]["stats"]; locale: Locale;
};

/** The key figures of the chosen dates, in people. */
export default function JourneyStats({ totals, registered, isAllTime, text, locale }: JourneyStatsProps) {
  const numberFormat = new Intl.NumberFormat(locale === "mn" ? "mn-MN" : "en-GB");
  const ofVisitors = (people: number) => `${formatShare(people, totals.visitors)} ${text.ofVisitors}`;
  const cards = [
    { label: text.visitors, value: totals.visitors },
    { label: isAllTime ? text.registered : text.newlyRegistered, value: registered },
    { label: text.uploaded, value: totals.uploaded, hint: ofVisitors(totals.uploaded) },
    { label: text.started, value: totals.started, hint: ofVisitors(totals.started) },
    { label: text.imaged, value: totals.imaged, hint: ofVisitors(totals.imaged) },
    { label: text.patterned, value: totals.patterned, hint: ofVisitors(totals.patterned) },
    { label: text.abandoned, value: totals.abandoned, hint: `${formatShare(totals.abandoned, totals.uploaded)} ${text.abandonedHint}` },
  ];
  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
      {cards.map((card) => (
        <div key={card.label} className="rounded-lg border border-line bg-surface p-3">
          <p className="text-[12px] text-ink-2 lg:min-h-9">{card.label}</p>
          <p className={`mt-1 font-semibold tracking-tight ${card.value === null ? "text-[15px] text-ink-3" : "text-[26px]"}`}>
            {card.value === null ? text.unknown : numberFormat.format(card.value)}
          </p>
          {card.hint && <p className="text-[12px] text-ink-3">{card.hint}</p>}
        </div>
      ))}
    </section>
  );
}
