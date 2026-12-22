import { Trash2 } from "lucide-react";
import { useContext } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { GraphicStudioContext } from "../_features/GraphicStudioContext";
import DeelGraphicPlace from "./DeelGraphicPlace";

/**
 * The picked graphic's panel on the 2D sheet (F4): its name, size and turn, how to change them, and Remove; or why the last
 * picture was refused.
 */
export default function GraphicPanel() {
  const t = useDictionary().graphics;
  const studio = useContext(GraphicStudioContext);
  const graphic = studio?.graphics.find(({ id }) => id === studio.selected);
  if (!studio || (!graphic && !studio.refusal)) return null;
  return (
    <div data-graphic-panel="true" role="region" aria-label={t.title}
      className="absolute bottom-16 left-3 z-10 max-w-72 rounded-lg border border-line bg-surface/95 p-3 text-[12.5px] text-ink-2 shadow-lg backdrop-blur">
      {graphic && (
        <>
          <p className="truncate font-semibold text-ink">{t.title}: {graphic.name}</p>
          <p className="mt-0.5 tabular-nums">{fillTemplate(t.size, { width: graphic.width.toFixed(1), height: (graphic.width * graphic.aspect).toFixed(1), angle: String(Math.round(graphic.angle)) })}</p>
          <p className="mt-1.5 text-ink-3">{t.hint}</p>
          {graphic.piece === "deelBody" && <DeelGraphicPlace graphic={graphic} change={studio.change} />}
          <button type="button" onClick={() => studio.remove(graphic.id)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-1 text-ink hover:bg-surface-2">
            <Trash2 className="size-3.5" aria-hidden /> {t.remove}
          </button>
        </>
      )}
      {!graphic && studio.refusal && <p role="alert" className="text-bad">{t.refusals[studio.refusal]}</p>}
    </div>
  );
}
