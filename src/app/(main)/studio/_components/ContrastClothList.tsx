import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ContrastCloth } from "@/types/prints";

/** Each second cloth the pattern's coloured pieces are cut from (D-80, D-90): its colour, how much, and which pieces. */
export default function ContrastClothList({ cloths }: { cloths: ContrastCloth[] }) {
  const { sewing: t, pattern } = useDictionary();
  return (
    <ul className="mt-2 flex flex-col gap-1.5" data-contrast-cloths="true">
      {cloths.map((cloth) => (
        <li key={cloth.pieces.map(({ id }) => id).join()} className="flex items-start gap-2 text-[12px] leading-relaxed text-ink-2">
          <span aria-hidden className="mt-1 size-3 shrink-0 rounded-sm border border-line-strong" style={{ background: cloth.dye.hex ?? "transparent" }} />
          <span>{fillTemplate(t.contrastCloth, { metres: cloth.meters.toFixed(1), pieces: cloth.pieces.map((piece) => pieceLabel(piece, pattern.pieces)).join(", ") })}</span>
        </li>
      ))}
    </ul>
  );
}
