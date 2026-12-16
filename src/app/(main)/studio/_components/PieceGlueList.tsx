import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ClothPieceId } from "@/types/freePiece";

type PieceGlueListProps = { others: { id: ClothPieceId; name?: string }[]; glued?: ClothPieceId[]; onChange: (glue: ClothPieceId[]) => void };

/** As `pieceContactsSchema` allows. */
const MOST_GLUED = 8;

/**
 * The pieces this one is glued to (plan D7, CLO's Glue / Bond): once the garment is sewn, wherever the two lie together they
 * bond flat, as a fused interfacing or a patch does. Tick the other pieces.
 */
export default function PieceGlueList({ others, glued = [], onChange }: PieceGlueListProps) {
  const t = useDictionary(), p = t.properties;
  if (!others.length) return null;
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-[12px] text-ink-2">{p.glue}</legend>
      {others.map((piece) => {
        const isOn = glued.includes(piece.id);
        return (
          <label key={piece.id} className="flex items-center gap-2 text-[12px] text-ink">
            <input type="checkbox" checked={isOn} disabled={!isOn && glued.length >= MOST_GLUED}
              onChange={(event) => onChange(event.target.checked ? [...glued, piece.id] : glued.filter((id) => id !== piece.id))} className="accent-[var(--accent)]" />
            {pieceLabel(piece, t.pattern.pieces)}
          </label>
        );
      })}
      <p className="text-[11px] leading-relaxed text-ink-3">{p.glueHint}</p>
    </fieldset>
  );
}
