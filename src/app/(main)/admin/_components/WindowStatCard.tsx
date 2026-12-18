import type { WindowCounts } from "@/types/activity";
import type { Dictionary } from "@/types/i18n";

type WindowStatCardProps = { label: string; counts: WindowCounts; windows: Dictionary["admin"]["windows"] };

/** A count over the last day, 7 days and 30 days, side by side. */
export default function WindowStatCard({ label, counts, windows }: WindowStatCardProps) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <p className="text-[12px] text-ink-2">{label}</p>
      <dl className="mt-2 grid grid-cols-3 gap-2">
        {(["day", "week", "month"] as const).map((window) => (
          <div key={window}>
            <dt className="text-[11px] text-ink-3">{windows[window]}</dt>
            <dd className="text-xl font-semibold tabular-nums text-ink">{counts[window].toLocaleString("en-US")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
