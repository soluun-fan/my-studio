import type { FunnelRow } from "@/types/activity";
import type { Dictionary } from "@/types/i18n";
import { conversionPercent } from "../_features/conversionPercent";

type FunnelSectionProps = { funnel: FunnelRow[]; text: Dictionary["admin"] };

const percent = (value: number | null) => (value === null ? "—" : `${value}%`);

/** Each step of the journey: members who reached it, and the share kept from the step before and from registration. */
export default function FunnelSection({ funnel, text }: FunnelSectionProps) {
  const start = funnel[0]?.users ?? 0;
  return (
    <section aria-labelledby="funnel" className="space-y-3">
      <div>
        <h2 id="funnel" className="text-sm font-semibold text-ink">{text.funnel}</h2>
        <p className="mt-1 max-w-3xl text-[12px] text-ink-3">{text.funnelHint}</p>
      </div>
      <div className="overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-line text-[12px] text-ink-2">
            <tr>
              <th className="px-4 py-2 font-medium">{text.stage}</th>
              <th className="px-4 py-2 text-right font-medium">{text.members}</th>
              <th className="px-4 py-2 text-right font-medium">{text.fromPrevious}</th>
              <th className="w-1/3 px-4 py-2 font-medium">{text.fromStart}</th>
            </tr>
          </thead>
          <tbody>
            {funnel.map((row, index) => {
              const ofStart = conversionPercent(row.users, start);
              return (
                <tr key={row.stage} className="border-b border-line last:border-0">
                  <td className="px-4 py-2 text-ink">{text.stages[row.stage]}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-ink">{row.users.toLocaleString("en-US")}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-ink-2">{index === 0 ? "—" : percent(conversionPercent(row.users, funnel[index - 1].users))}</td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-3">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(ofStart ?? 0, 100)}%` }} />
                      </div>
                      <span className="w-10 text-right tabular-nums text-ink-2">{percent(ofStart)}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
