import PanelSection from "@/components/workspace/PanelSection";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern, PieceId } from "@/types/pattern";
import { pieceBrowserRows } from "../_features/pieceBrowserRows";

type PieceBrowserProps = {
  pattern: DraftedPattern;
  material: FabricId;
  fabricHex: string;
  selectedPiece: PieceId | null;
  onSelectPiece: (piece: PieceId | null) => void;
};

/** What the garment is made of: one row per pattern piece (click to select it in 2D and 3D) and the fabric in use. */
export default function PieceBrowser({ pattern, material, fabricHex, selectedPiece, onSelectPiece }: PieceBrowserProps) {
  const dictionary = useDictionary();
  const t = dictionary.studio.pieceBrowser;
  const labels = dictionary.pattern;
  const rows = pieceBrowserRows(pattern);

  return (
    <PanelSection title={t.title} meta={fillTemplate(t.total, { count: rows.length })}>
      <ul aria-label={t.title} className="-mx-1.5 space-y-0.5">
        {rows.map((row) => {
          const isSelected = row.id === selectedPiece;
          return (
            <li key={row.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                title={labels.cut[row.cut]}
                onClick={() => onSelectPiece(isSelected ? null : row.id)}
                className={`flex h-7 w-full items-center gap-2 rounded px-1.5 text-left text-[12.5px] transition focus-visible:outline-2 focus-visible:outline-accent ${
                  isSelected ? "bg-accent/15 text-ink ring-1 ring-accent" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <span aria-hidden className="size-3 shrink-0 rounded-sm border border-line-strong" style={{ backgroundColor: row.swatch }} />
                <span className="min-w-0 flex-1 truncate font-medium">{labels.pieces[row.id]}</span>
                <span className="shrink-0 text-ink-3 tabular-nums">{fillTemplate(t.count, { count: row.count })}</span>
                <span className="w-[92px] shrink-0 text-right text-ink-3 tabular-nums">
                  {fillTemplate(dictionary.studio.detail.sizeValue, { width: row.widthCm.toFixed(1), height: row.heightCm.toFixed(1) })}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 flex items-center gap-2 border-t border-line pt-2 text-[12.5px] text-ink-2">
        <span aria-hidden className="size-3 shrink-0 rounded-full border border-line-strong" style={{ backgroundColor: fabricHex }} />
        <span className="text-ink-3">{t.fabric}</span>
        <span className="min-w-0 flex-1 truncate text-right font-medium text-ink">{dictionary.studio.material.names[material]}</span>
      </p>
    </PanelSection>
  );
}
