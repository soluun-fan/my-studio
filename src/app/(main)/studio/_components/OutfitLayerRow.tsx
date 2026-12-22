"use client";

import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Eye, EyeOff, PenLine, X } from "lucide-react";
import { useState } from "react";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";
import type { OutfitGarment } from "@/types/outfit";
import { outfitColour } from "../_features/outfitColour";
import OutfitGarmentFacts from "./OutfitGarmentFacts";

type OutfitLayerRowProps = {
  garment: OutfitGarment; name: string; canOut: boolean; canIn: boolean;
  onFabric: (fabric: FabricId) => void; /** Absent: no colour here. */ onColour?: (hex: string) => void; onMove: (by: -1 | 1) => void; onEdit: () => void; onRemove: () => void;
  /** Absent: the studio offers no hiding. */ onHide?: (isHidden: boolean) => void;
};

const FABRICS = Object.keys(FABRIC_PRESETS) as FabricId[];
const icon = "grid size-6 shrink-0 place-items-center rounded text-ink-2 hover:bg-surface-3 hover:text-ink disabled:opacity-30";

/** One garment worn with the edited one (D-65): its colour and fabric, one layer in or out, edit it, take it off for now or remove it, and its own pattern. */
export default function OutfitLayerRow({ garment, name, canOut, canIn, onFabric, onColour, onMove, onEdit, onRemove, onHide }: OutfitLayerRowProps) {
  const t = useDictionary(), o = t.outfit;
  const [isOpen, setIsOpen] = useState(false);
  const button = (label: string, Icon: typeof X, onClick: () => void, isDisabled = false) => (
    <button type="button" className={icon} aria-label={fillTemplate(label, { name })} title={fillTemplate(label, { name })} disabled={isDisabled} onClick={onClick}><Icon className="size-3.5" aria-hidden /></button>
  );
  return (
    <li className={`px-1 py-1 ${garment.isHidden ? "opacity-60" : ""}`}>
      <div className="flex items-center gap-1">
        <button type="button" className={icon} aria-expanded={isOpen} aria-label={fillTemplate(o.details, { name })} title={fillTemplate(o.details, { name })} onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <ChevronDown className="size-3.5" aria-hidden /> : <ChevronRight className="size-3.5" aria-hidden />}
        </button>
        <span className="min-w-0 flex-1 truncate">{name}{garment.isHidden && <span className="ml-1 text-[10.5px] text-ink-3">({o.hidden})</span>}</span>
        {button(o.outward, ArrowUp, () => onMove(1), !canOut)}
        {button(o.inward, ArrowDown, () => onMove(-1), !canIn)}
        {button(o.editHint, PenLine, onEdit)}
        {onHide && (garment.isHidden ? button(o.show, EyeOff, () => onHide(false)) : button(o.hide, Eye, () => onHide(true)))}
        {button(o.remove, X, onRemove)}
      </div>
      <div className="mt-0.5 ml-7 flex items-center gap-1">
        {onColour && <input type="color" aria-label={fillTemplate(o.colour, { name })} title={fillTemplate(o.colour, { name })} value={outfitColour(garment)}
          onChange={(event) => onColour(event.target.value)} className="h-6 w-7 shrink-0 cursor-pointer rounded border border-line bg-surface-2 p-0.5" />}
        <select aria-label={fillTemplate(o.fabric, { name })} value={garment.fabric} onChange={(event) => onFabric(event.target.value as FabricId)}
          className="min-w-0 flex-1 rounded border border-line bg-surface-2 px-1 py-0.5 text-[11.5px]">
          {FABRICS.map((id) => <option key={id} value={id}>{t.studio.material.names[id]}</option>)}
        </select>
      </div>
      {isOpen && <OutfitGarmentFacts garment={garment} name={name} />}
    </li>
  );
}
