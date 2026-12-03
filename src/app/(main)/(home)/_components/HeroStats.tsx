import type { HeroStats as Stats } from "../_features/heroStats";
import type { Dictionary } from "@/types/i18n";

type HeroStatsProps = { stats: Stats; text: Dictionary["home"]["hero"] };

/** Three live numbers from the sample draft, set like dimension labels on a pattern. */
export default function HeroStats({ stats, text }: HeroStatsProps) {
  const items = [
    { value: String(stats.pieces), label: text.stats.pieces },
    { value: stats.armholeCm.toFixed(1), label: text.stats.armhole },
    { value: stats.fabricMeters.toFixed(1), label: text.stats.fabric },
  ];

  return (
    <div className="mt-10">
      <dl className="grid max-w-[30rem] grid-cols-3 divide-x divide-line border-y border-line">
        {items.map((item) => (
          <div key={item.label} className="px-4 py-3 first:pl-0">
            <dd className="text-[26px] font-semibold tracking-[-0.02em] text-ink tabular-nums">{item.value}</dd>
            <dt className="text-[12px] text-ink-3">{item.label}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[11.5px] text-ink-3">{text.statsNote}</p>
    </div>
  );
}
