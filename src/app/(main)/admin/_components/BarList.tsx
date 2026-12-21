import { formatShare } from "../_features/formatShare";

type BarListProps = { bars: { key: string; label: string; people: number }[]; total: number };

/** A bar chart lying down: a name, its bar against the longest, the count and its share of the total, all written out. */
export default function BarList({ bars, total }: BarListProps) {
  const longest = Math.max(1, ...bars.map((bar) => bar.people));
  return (
    <ul className="flex flex-col gap-3 text-[13px]">
      {bars.map((bar) => (
        <li key={bar.key} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1">
          <span className={bar.people ? "" : "text-ink-3"}>{bar.label}</span>
          <span className="tabular-nums">
            <strong className="font-semibold">{bar.people}</strong> <span className="inline-block w-10 text-right text-ink-2">{formatShare(bar.people, total)}</span>
          </span>
          <span aria-hidden className="col-span-2 h-2 rounded-r bg-surface-2">
            <span className="block h-full rounded-r bg-accent" style={{ width: `${(bar.people / longest) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
