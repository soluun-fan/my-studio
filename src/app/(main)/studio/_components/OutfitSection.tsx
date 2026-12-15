import { useState } from "react";
import { ArrowDown, ArrowUp, PenLine, X } from "lucide-react";
import PanelSection from "@/components/workspace/PanelSection";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { GARMENT_KINDS } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { FabricId } from "@/types/fabric";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";

type OutfitSectionProps = {
  /** The garment being edited, outermost. */
  edited: GarmentSpec;
  outfit: OutfitGarment[];
  canAdd: boolean;
  onAdd: (kind: GarmentKind) => void;
  onFabric: (index: number, fabric: FabricId) => void;
  onMove: (index: number, by: -1 | 1) => void;
  onRemove: (index: number) => void;
  /** Takes garment `index` up for editing; the one edited until now goes in its place. */
  onEdit: (index: number) => void;
};

const FABRICS = Object.keys(FABRIC_PRESETS) as FabricId[];
const icon = "grid size-6 place-items-center rounded text-ink-2 hover:bg-surface-3 hover:text-ink disabled:opacity-30";

/** The Object Browser's garments (CLO's outfit): the one edited on top, those worn under it below, each layer movable in or out. */
export default function OutfitSection({ edited, outfit, canAdd, onAdd, onFabric, onMove, onRemove, onEdit }: OutfitSectionProps) {
  const t = useDictionary(), o = t.outfit, kinds = t.studio.customize.kinds;
  const [adding, setAdding] = useState<GarmentKind>("pants");
  // Shown outermost first, as worn; the outfit itself is innermost first.
  const rows = outfit.map((garment, index) => ({ garment, index })).reverse();
  return (
    <PanelSection title={o.title} meta={o.meta}>
      <ul className="space-y-1 text-[12.5px]">
        <li aria-current="true" className="flex items-center gap-2 rounded-md bg-select/15 px-2 py-1.5 ring-1 ring-select/60">
          <span className="flex-1 truncate font-medium">{kinds[garmentKind(edited)]}</span>
          <span className="text-[11px] text-ink-3">{o.editing}</span>
        </li>
        {rows.length > 0 && <li className="px-2 pt-1 text-[11px] text-ink-3">{o.under}</li>}
        {rows.map(({ garment, index }) => {
          const name = kinds[garmentKind(garment.spec)];
          return (
            <li key={index} className="flex items-center gap-1 px-2 py-1">
              <span className="w-16 truncate">{name}</span>
              <select aria-label={fillTemplate(o.fabric, { name })} value={garment.fabric} onChange={(event) => onFabric(index, event.target.value as FabricId)}
                className="min-w-0 flex-1 rounded border border-line bg-surface-2 px-1 py-0.5 text-[11.5px]">
                {FABRICS.map((id) => <option key={id} value={id}>{t.studio.material.names[id]}</option>)}
              </select>
              <button type="button" className={icon} aria-label={fillTemplate(o.outward, { name })} title={fillTemplate(o.outward, { name })} disabled={index === outfit.length - 1} onClick={() => onMove(index, 1)}><ArrowUp className="size-3.5" aria-hidden /></button>
              <button type="button" className={icon} aria-label={fillTemplate(o.inward, { name })} title={fillTemplate(o.inward, { name })} disabled={index === 0} onClick={() => onMove(index, -1)}><ArrowDown className="size-3.5" aria-hidden /></button>
              <button type="button" className={icon} aria-label={fillTemplate(o.editHint, { name })} title={fillTemplate(o.editHint, { name })} onClick={() => onEdit(index)}><PenLine className="size-3.5" aria-hidden /></button>
              <button type="button" className={icon} aria-label={fillTemplate(o.remove, { name })} title={fillTemplate(o.remove, { name })} onClick={() => onRemove(index)}><X className="size-3.5" aria-hidden /></button>
            </li>
          );
        })}
      </ul>
      {rows.length === 0 && <p className="mt-1 px-2 text-[11px] text-ink-3">{o.none}</p>}
      <div className="mt-2 flex items-center gap-1.5 px-2">
        <select aria-label={o.add} value={adding} onChange={(event) => setAdding(event.target.value as GarmentKind)} disabled={!canAdd}
          className="min-w-0 flex-1 rounded border border-line bg-surface-2 px-1 py-1 text-[12px]">
          {GARMENT_KINDS.map((kind) => <option key={kind} value={kind}>{kinds[kind]}</option>)}
        </select>
        <button type="button" disabled={!canAdd} onClick={() => onAdd(adding)} className="rounded-md border border-line bg-surface-2 px-2 py-1 text-[12px] font-medium hover:bg-surface-3 disabled:opacity-40">{o.add}</button>
      </div>
      <p className="mt-1 px-2 text-[11px] text-ink-3">{canAdd ? (rows.length > 0 ? o.slow : "") : o.full}</p>
    </PanelSection>
  );
}
