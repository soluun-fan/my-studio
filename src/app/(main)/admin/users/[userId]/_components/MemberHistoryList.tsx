import { formatAdminDate } from "@/lib/format/formatAdminDate";
import type { HistoryItem } from "@/types/activity";
import type { Dictionary, Locale } from "@/types/i18n";

type MemberHistoryListProps = { history: HistoryItem[]; text: Dictionary["admin"]; locale: Locale };

const toneOf = (kind: HistoryItem["kind"]) => (kind === "generation_failed" ? "text-bad" : kind === "generation_succeeded" ? "text-ok" : kind === "generation_abandoned" ? "text-warn" : "text-ink");

/** A member's activity, newest first: what they did, on which garment, and why a generation failed. */
export default function MemberHistoryList({ history, text, locale }: MemberHistoryListProps) {
  if (history.length === 0) return <p className="text-[13px] text-ink-3">{text.noHistory}</p>;
  return (
    <ol className="divide-y divide-line rounded-lg border border-line bg-surface text-[13px]">
      {history.map((item, index) => (
        <li key={`${item.at.toISOString()}-${index}`} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-2">
          <span className="w-44 shrink-0 tabular-nums text-ink-3">{formatAdminDate(item.at, locale)}</span>
          <span className={toneOf(item.kind)}>{text.kinds[item.kind]}</span>
          {item.garment && <span className="text-ink-2">{item.garment}</span>}
          {item.error && <span className="text-ink-3">{item.error}</span>}
        </li>
      ))}
    </ol>
  );
}
