"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { FabricId } from "@/types/fabric";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentSpec } from "@/types/pattern";
import { layerStack } from "../_features/layerStack";
import type { LibraryItem } from "../_features/libraryItemSchema";
import OutfitAddPicker from "./OutfitAddPicker";
import OutfitLayerRow from "./OutfitLayerRow";

type OutfitSectionProps = {
  /** The garment being edited. */
  edited: GarmentSpec;
  /** Garments worn with it, innermost first (those over it flagged `isOver`). */
  outfit: OutfitGarment[];
  onFabric: (index: number, fabric: FabricId) => void;
  /** The colour garment `index` is shown in (#rrggbb). Absent: no colour here. */
  onColour?: (index: number, hex: string) => void;
  /** Garment `index` one layer in (−1) or out (+1), past the edited garment too. */
  onMove: (index: number, by: -1 | 1) => void;
  onRemove: (index: number) => void;
  /** Takes garment `index` up for editing; the one edited until now stays in its layer. */
  onEdit: (index: number) => void;
  /** Puts a Library garment on (false when it is no garment or the outfit is full). Absent: nothing is added here. */
  onAdd?: (item: LibraryItem, edited: GarmentSpec) => boolean;
  /** Takes garment `index` off for now, or on again. Absent: no hiding. */
  onHide?: (index: number, isHidden: boolean) => void;
};

/** As many garments as are worn with the edited one at most (`outfitSchema`). */
const MOST = 3;
const icon = "grid size-6 shrink-0 place-items-center rounded text-ink-2 hover:bg-surface-3 hover:text-ink disabled:opacity-30";

/**
 * The Object Browser's garments (CLO's outfit, D-65): every garment worn, outermost first, the edited one among them in its own
 * layer. Each moves in or out a layer, the edited one too (by trading places with its neighbour); the others can be edited,
 * taken off for now, removed, and show their own pattern. Garments are put on from the Library here (the one control for it).
 */
export default function OutfitSection({ edited, outfit, onFabric, onColour, onMove, onRemove, onEdit, onAdd, onHide }: OutfitSectionProps) {
  const t = useDictionary(), o = t.outfit, kinds = t.studio.customize.kinds;
  const stack = layerStack(outfit);
  const nameOf = (spec: GarmentSpec) => (spec.isDrawnOnly ? t.selection.drawnPieces : kinds[garmentKind(spec)]);
  const editedName = nameOf(edited);
  // Shown outermost first, as worn.
  const rows = stack.map((layer, at) => ({ layer, at })).reverse();
  return (
    <div className="p-2">
      {outfit.length > 0 && <p className="px-2 pb-1 text-[11px] text-ink-3">{o.worn}</p>}
      <ul className="space-y-0.5 text-[12.5px]">
        {rows.map(({ layer, at }) => {
          const above = stack[at + 1], below = stack[at - 1];
          if (layer === "edited") return (
            <li key="edited" aria-current="true" className="flex items-center gap-1 rounded-md bg-select/15 px-2 py-1.5 ring-1 ring-select/60">
              <span className="flex-1 truncate font-medium">{editedName}</span>
              <span className="text-[11px] text-ink-3">{o.editing}</span>
              {outfit.length > 0 && <>
                <button type="button" className={icon} aria-label={fillTemplate(o.outward, { name: editedName })} title={fillTemplate(o.outward, { name: editedName })} disabled={!above || above === "edited"} onClick={() => above && above !== "edited" && onMove(above.index, -1)}><ArrowUp className="size-3.5" aria-hidden /></button>
                <button type="button" className={icon} aria-label={fillTemplate(o.inward, { name: editedName })} title={fillTemplate(o.inward, { name: editedName })} disabled={!below || below === "edited"} onClick={() => below && below !== "edited" && onMove(below.index, 1)}><ArrowDown className="size-3.5" aria-hidden /></button>
              </>}
            </li>
          );
          const { index } = layer, garment = outfit[index];
          return (
            <OutfitLayerRow key={index} garment={garment} name={nameOf(garment.spec)} canOut={Boolean(above)} canIn={Boolean(below)}
              onFabric={(fabric) => onFabric(index, fabric)} onColour={onColour && ((hex) => onColour(index, hex))} onMove={(by) => onMove(index, by)} onEdit={() => onEdit(index)} onRemove={() => onRemove(index)}
              onHide={onHide && ((isHidden) => onHide(index, isHidden))} />
          );
        })}
      </ul>
      {outfit.length === 0 && <p className="mt-1 px-2 text-[11px] text-ink-3">{o.none}</p>}
      {outfit.some((garment) => garment.isOver && !garment.isHidden) && <p className="mt-1 px-2 text-[11px] text-ink-3">{o.overLive}</p>}
      {onAdd && <OutfitAddPicker isFull={outfit.length >= MOST} onAdd={(item) => onAdd(item, edited)} />}
    </div>
  );
}
