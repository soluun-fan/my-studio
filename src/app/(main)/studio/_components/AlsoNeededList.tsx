import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { TrimNotion } from "@/types/trimNotion";

/** What to buy besides the fabric for the trims added (D-64): each strap or elastic with its size, each zip with its length. */
export default function AlsoNeededList({ notions }: { notions: TrimNotion[] }) {
  const t = useDictionary().sewing.trims;
  const lineOf = (notion: TrimNotion) => notion.kind === "zipper"
    ? fillTemplate(t.buy.zipper, { length: notion.lengthCm })
    : fillTemplate(notion.kind === "elastic" ? t.buy.elastic : t.buy.strap, { name: notion.name, width: notion.widthCm, length: notion.lengthCm });
  return (
    <div className="mt-3 rounded-lg border border-line p-3">
      <h3 className="text-xs font-semibold text-ink">{t.buyTitle}</h3>
      <ul className="mt-1.5 space-y-1 text-[12.5px] leading-relaxed text-ink-2">
        {notions.map((notion, k) => <li key={k} className="tabular-nums">{lineOf(notion)}</li>)}
      </ul>
    </div>
  );
}
