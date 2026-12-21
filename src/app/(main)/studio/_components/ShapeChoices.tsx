import { useDictionary } from "@/lib/i18n/useDictionary";
import type { AddedPartId } from "@/types/addedPart";
import { partLookOf } from "@/lib/parts/partLookOf";
import { partPlacesOf } from "../_features/partPlacesOf";
import { partSwapsOf } from "../_features/partSwapsOf";
import { useCommandStore } from "../_features/useCommandStore";
import type { ShapeStudio } from "../_features/useShapeStudio";
import PartPicture from "./PartPicture";
import PillGroup from "./PillGroup";

type ShapeChoicesProps = { id: AddedPartId; shape: ShapeStudio; onDone: () => void };

/** What a part can become, on the edge it is on, and where else it can be sewn. A patch put on the other side turns the camera there. */
export default function ShapeChoices({ id, shape, onDone }: ShapeChoicesProps) {
  const t = useDictionary().shaping, store = useCommandStore();
  const part = shape.spec.addedParts?.find((one) => one.id === id), swaps = partSwapsOf(shape.spec, id).filter((recipe) => part && t.recipes[recipe.id] !== (part.name ?? t.recipes[partLookOf(part)])), places = partPlacesOf(shape.spec, id);
  if (!part) return null;
  return (
    <div className="max-h-52 space-y-2.5 overflow-y-auto border-t border-line pt-2">
      {swaps.length > 0 && (
        <div>
          <p className="mb-1.5 text-[12px] text-ink-3">{t.changeTo}</p>
          <div className="flex flex-wrap gap-1.5">
            {swaps.map((recipe) => (
              <button key={recipe.id} type="button" onClick={() => { shape.swap(id, recipe, t.recipes[recipe.id]); onDone(); }}
                className="flex w-[66px] flex-col items-center gap-0.5 rounded-md border border-line bg-surface-2 px-1 py-1.5 text-center text-[11.5px] leading-tight font-medium text-ink transition hover:border-accent">
                <PartPicture id={recipe.id} className="size-9" />{t.recipes[recipe.id]}
              </button>
            ))}
          </div>
        </div>
      )}
      {places.length > 1 && (
        <PillGroup<string> label={t.moveTo} value={part.on} options={places.map((place) => ({ value: place, label: t.places[place] }))}
          onChange={(value) => {
            const to = places.find((place) => place === value);
            if (!to) return;
            shape.move(id, to);
            if (part.kind === "patch") store.run(to === "back" ? "view.back" : "view.front");
            onDone();
          }} />
      )}
    </div>
  );
}
