import type { AdminOverview } from "@/types/admin";
import type { Dictionary, Locale } from "@/types/i18n";

type AdminStatsProps = { overview: AdminOverview; text: Dictionary["admin"]["stats"]; locale: Locale };

/** Three counts side by side (stacked on a phone): all members, new this week, active this week. */
export default function AdminStats({ overview, text, locale }: AdminStatsProps) {
  const numberFormat = new Intl.NumberFormat(locale === "mn" ? "mn-MN" : "en-GB");
  const stats = [
    { label: text.total, value: overview.totalMembers },
    { label: text.newThisWeek, value: overview.newThisWeek },
    { label: text.activeThisWeek, value: overview.activeThisWeek },
  ];
  return (
    <section className="grid gap-3 sm:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-lg border border-line bg-surface p-4">
          <p className="text-[13px] text-ink-2">{stat.label}</p>
          <p className="mt-1 text-[28px] font-semibold tabular-nums tracking-tight">{numberFormat.format(stat.value)}</p>
        </div>
      ))}
    </section>
  );
}
