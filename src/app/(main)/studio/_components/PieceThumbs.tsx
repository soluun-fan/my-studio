import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ClothPieceId } from "@/types/freePiece";
import type { PatternPiece } from "@/types/pattern";

type PieceThumbsProps = { pieces: PatternPiece[]; selected: ClothPieceId | null; onSelect: (piece: ClothPieceId) => void };

/** The pattern's pieces as small numbered pictures: press one and it lights up on the fabric; the picked one is named below. */
export default function PieceThumbs({ pieces, selected, onSelect }: PieceThumbsProps) {
  const names = useDictionary().pattern.pieces;
  const picked = pieces.findIndex(({ id }) => id === selected);
  return (
    <section className="border-b border-line p-3">
      <ul className="grid grid-cols-4 gap-2">
        {pieces.map((piece, k) => {
          const { minX, minY, maxX, maxY } = piece.bounds, label = pieceLabel(piece, names), isPicked = piece.id === selected;
          return (
            <li key={piece.id}>
              <button type="button" onClick={() => onSelect(piece.id)} aria-pressed={isPicked} aria-label={label} title={label}
                className={`relative flex h-16 w-full items-center justify-center rounded-lg border-2 bg-app px-1.5 pt-3.5 pb-1.5 transition ${isPicked ? "border-accent" : "border-transparent hover:border-line-strong"}`}>
                <span className="absolute top-0.5 left-1.5 text-[12px] font-bold text-ink">{k + 1}</span>
                <svg viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} className="h-full w-full" aria-hidden><path d={piece.cutPath} className="fill-accent" /></svg>
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="mt-2 min-h-5 text-[13px] font-semibold text-ink">{picked >= 0 && `${picked + 1} · ${pieceLabel(pieces[picked], names)}`}</p>
    </section>
  );
}
