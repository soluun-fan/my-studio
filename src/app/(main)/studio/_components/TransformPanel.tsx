import { FlipHorizontal2, RotateCcw } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useStudioSettings } from "../_features/useStudioSettings";
import { PIECE_SCALE_RANGE } from "@/lib/pattern/pieceScaleRange";
import type { PiecePlacement } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";
import TransformField from "./TransformField";

type TransformPanelProps = {
  piece: ClothPieceId | null;
  /** What the piece is called on screen. */
  label: string;
  placement: PiecePlacement | undefined;
  /** The piece's scale by hand, 1 = as drafted. */
  pieceScale: number;
  onPlace: (next: PiecePlacement | null) => void;
  onScale: (next: number | null) => void;
};

const STILL: PiecePlacement = { x: 0, y: 0, rotation: 0, flip: false };

/** CLO's Transform Pattern numbers for the selected piece: where it lies, its turn, its scale, flip, and put it back. */
export default function TransformPanel({ piece, label, placement, pieceScale, onPlace, onScale }: TransformPanelProps) {
  const t = useDictionary();
  const text = t.toolbar, { units } = useStudioSettings(), perUnit = units === "in" ? 2.54 : 1, unit = { unit: t.pattern.units[units] };
  const at = placement ?? STILL;
  const box = "absolute top-3 left-3 z-10 w-56 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur";
  if (!piece) return <p className={box}>{text.pickPiece}</p>;
  const isChanged = Boolean(placement) || pieceScale !== 1;
  return (
    <section aria-label={fillTemplate(text.transformPanel, { piece: label })} className={box}>
      <h3 className="mb-2 font-semibold">{fillTemplate(text.transformPanel, { piece: label })}</h3>
      <div className="grid grid-cols-2 gap-2">
        <TransformField label={fillTemplate(text.moveX, unit)} value={at.x / perUnit} step={0.5} onChange={(x) => onPlace({ ...at, x: x * perUnit })} />
        <TransformField label={fillTemplate(text.moveY, unit)} value={at.y / perUnit} step={0.5} onChange={(y) => onPlace({ ...at, y: y * perUnit })} />
        <TransformField label={text.rotation} value={at.rotation} step={15} min={-180} max={180} onChange={(rotation) => onPlace({ ...at, rotation })} />
        <TransformField label={text.pieceScale} value={Math.round(pieceScale * 100)} step={5} min={PIECE_SCALE_RANGE.min * 100} max={PIECE_SCALE_RANGE.max * 100} onChange={(percent) => onScale(percent / 100)} />
      </div>
      <p className="mt-2 text-[11px] text-ink/60">{text.pieceScaleNote}</p>
      <div className="mt-2 flex gap-2">
        <button type="button" aria-pressed={at.flip} onClick={() => onPlace({ ...at, flip: !at.flip })}
          className={`flex flex-1 items-center justify-center gap-1 rounded-md border border-line px-2 py-1.5 ${at.flip ? "bg-accent text-accent-ink" : "hover:bg-surface-2"}`}>
          <FlipHorizontal2 className="size-3.5" aria-hidden /> {text.flip}
        </button>
        <button type="button" title={text.resetTransform} aria-label={text.resetTransform} disabled={!isChanged}
          onClick={() => { onPlace(null); onScale(null); }} className="rounded-md border border-line px-2 py-1.5 hover:bg-surface-2 disabled:opacity-40">
          <RotateCcw className="size-3.5" aria-hidden />
        </button>
      </div>
    </section>
  );
}
