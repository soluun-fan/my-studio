import { Ruler, X } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import { partRecipesFor } from "../_features/partRecipesFor";
import { shapeName } from "../_features/shapeName";
import { shapeTargetsOf } from "../_features/shapeTargetsOf";
import { useCommandStore } from "../_features/useCommandStore";
import { useShape } from "../_features/useShape";
import PanelSection from "./PanelSection";
import PartPicture from "./PartPicture";

/** The Parts tray: pictures of the parts this garment can take (one tap sews one on), and what is on it to pick and shape by hand. */
export default function PartsTray() {
  const shape = useShape(), t = useDictionary().shaping, store = useCommandStore();
  if (!shape) return null;
  const recipes = partRecipesFor(shape.spec), targets = shapeTargetsOf(shape.spec), parts = shape.spec.addedParts ?? [];
  const isFull = parts.length >= ADDED_PART_LIMITS.most;
  const picked = shape.target && JSON.stringify(shape.target);
  if (recipes.length === 0 && targets.length === 0) return null;
  return (
    <>
      <PanelSection title={t.tray}>
        <p className="text-[12.5px] leading-snug text-ink-2">{isFull ? t.full : t.trayHint}</p>
        <div className="grid grid-cols-4 gap-1.5">
          {recipes.map((recipe) => (
            <button key={recipe.id} type="button" disabled={isFull} aria-label={fillTemplate(t.add, { name: t.recipes[recipe.id] })}
              onClick={() => { shape.add(recipe, t.recipes[recipe.id]); if (recipe.kind === "patch") store.run("view.front"); }}
              className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-lg border border-line bg-surface-2 px-1 py-1.5 text-center text-[11.5px] leading-tight font-medium text-ink transition enabled:hover:border-accent enabled:hover:bg-accent-soft enabled:active:scale-95 disabled:opacity-40">
              <PartPicture id={recipe.id} className="size-11" />{t.recipes[recipe.id]}
            </button>
          ))}
        </div>
      </PanelSection>
      <PanelSection title={t.onGarment}>
        <ul className="flex flex-wrap gap-1.5">
          {targets.map((target) => {
            const { name, place } = shapeName(shape.spec, target, t), key = JSON.stringify(target), isPicked = key === picked, id = target.kind === "part" ? target.id : null;
            const patch = id && parts.find((part) => part.id === id && part.kind === "patch");
            return (
              <li key={key} className={`flex items-center rounded-full border text-[12.5px] font-medium transition ${isPicked ? "border-accent bg-accent-soft text-ink" : "border-line bg-surface-2 text-ink-2 hover:border-line-strong"}`}>
                <button type="button" aria-pressed={isPicked} onClick={() => { shape.select(isPicked ? null : target); if (patch) store.run(patch.on === "back" ? "view.back" : "view.front"); }} className={`flex h-9 items-center gap-1.5 pl-3 ${id ? "pr-1" : "pr-3"}`}>
                  {!id && <Ruler className="size-3.5" aria-hidden />}{name}{place && <span className="font-normal text-ink-3">{place}</span>}
                </button>
                {id && <button type="button" aria-label={fillTemplate(t.removeNamed, { name })} title={t.remove} onClick={() => shape.remove(id)} className="mr-1 flex size-7 items-center justify-center rounded-full text-ink-3 hover:bg-surface-3 hover:text-ink"><X className="size-3.5" aria-hidden /></button>}
              </li>
            );
          })}
        </ul>
      </PanelSection>
    </>
  );
}
