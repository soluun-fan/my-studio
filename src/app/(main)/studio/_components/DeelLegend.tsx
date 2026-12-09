import type { Dictionary } from "@/types/i18n";

type DeelLegendProps = { text: Dictionary["deel"]["legend"] };

const ITEMS = [
  { key: "cut", color: "var(--ink)", dash: "" },
  { key: "enger", color: "var(--accent)", dash: "" },
  { key: "innerNeck", color: "var(--accent)", dash: "4 3" },
  { key: "backNeck", color: "var(--select)", dash: "" },
  { key: "guide", color: "var(--line-strong)", dash: "4 3" },
] as const;

/** What each line style on the deel drawing means. */
export default function DeelLegend({ text }: DeelLegendProps) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2">
      {ITEMS.map((item) => (
        <li key={item.key} className="flex items-center gap-2 text-[12px] text-ink-2">
          <svg width="26" height="6" aria-hidden>
            <line x1="0" y1="3" x2="26" y2="3" stroke={item.color} strokeWidth="2" strokeDasharray={item.dash} />
          </svg>
          {text[item.key]}
        </li>
      ))}
    </ul>
  );
}
