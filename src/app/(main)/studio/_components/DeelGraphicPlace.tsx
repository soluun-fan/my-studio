import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GraphicStudio, PieceGraphic } from "@/types/pieceGraphic";

type DeelGraphicPlaceProps = { graphic: PieceGraphic; change: GraphicStudio["change"] };

const CHOICE = "rounded-md border px-2 py-0.5 text-[11.5px]";
const isOn = (on: boolean) => `${CHOICE} ${on ? "border-[var(--accent)] bg-accent text-accent-ink" : "border-line text-ink hover:bg-surface-2"}`;

/**
 * For a graphic on the deel's body (D-84), which the 2D quarter shows once for all four layers: whether the deel's front or back
 * carries it, and on the wearer's left or right; each choice one change, as a drag is.
 */
export default function DeelGraphicPlace({ graphic, change }: DeelGraphicPlaceProps) {
  const t = useDictionary().graphics;
  const face = graphic.face ?? "front", side = graphic.side ?? "left";
  return (
    <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={`${t.deelFace.front} / ${t.deelFace.back}`}>
      {(["front", "back"] as const).map((each) => (
        <button key={each} type="button" aria-pressed={face === each} className={isOn(face === each)} onClick={() => change(graphic.id, { face: each })}>{t.deelFace[each]}</button>
      ))}
      {(["left", "right"] as const).map((each) => (
        <button key={each} type="button" aria-pressed={side === each} className={isOn(side === each)} onClick={() => change(graphic.id, { side: each })}>{t.deelSide[each]}</button>
      ))}
    </div>
  );
}
