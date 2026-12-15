import { Plus, Trash2 } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { FabricDye } from "@/types/fabric";

type ColourwayListProps = { dyes: FabricDye[]; shown: number; canAdd: boolean; onShow: (index: number) => void; onAdd: () => void; onRemove: () => void };

/** The Object Browser's colourways: the same garment in other colours and patterns; click one to show it, add a copy, delete the one shown. */
export default function ColourwayList({ dyes, shown, canAdd, onShow, onAdd, onRemove }: ColourwayListProps) {
  const b = useDictionary().browser;
  return (
    <div className="p-2">
      <ul className="space-y-0.5 text-[12.5px]">
        {dyes.map((dye, index) => (
          <li key={index}>
            <button type="button" aria-current={index === shown || undefined} onClick={() => onShow(index)}
              className={`flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left ${index === shown ? "bg-select/15 ring-1 ring-select/60" : "hover:bg-surface-2"}`}>
              <span className="size-4 rounded-sm border border-line" style={{ background: dye.print === "plain" ? dye.hex : `linear-gradient(135deg, ${dye.hex} 50%, ${dye.printHex} 50%)` }} />
              <span className="flex-1">{fillTemplate(b.colourway, { n: String(index + 1) })}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-1.5">
        <button type="button" disabled={!canAdd} onClick={onAdd} className="flex items-center gap-1 rounded-md border border-line bg-surface-2 px-2 py-1 text-[12px] hover:bg-surface-3 disabled:opacity-40"><Plus className="size-3.5" aria-hidden />{b.addColourway}</button>
        <button type="button" disabled={dyes.length < 2} onClick={onRemove} className="flex items-center gap-1 rounded-md border border-line bg-surface-2 px-2 py-1 text-[12px] hover:bg-surface-3 disabled:opacity-40"><Trash2 className="size-3.5" aria-hidden />{b.removeColourway}</button>
      </div>
    </div>
  );
}
