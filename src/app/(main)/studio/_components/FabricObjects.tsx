import { Plus, Trash2 } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { useFabricLibrary } from "../_features/useFabricLibrary";
import type { PatternPiece } from "@/types/pattern";
import type { FabricDye, FabricId } from "@/types/fabric";
import PieceFabricSelect from "./PieceFabricSelect";
export default function FabricObjects({ library, pieces, material, dye }: { library: ReturnType<typeof useFabricLibrary>; pieces: PatternPiece[]; material: FabricId; dye: FabricDye }) {
  const t = useDictionary();
  const all = [{ id: "main", fabric: material, hex: dye.hex }, ...library.additional];
  return <div className="space-y-3">
    <ul className="space-y-1">{all.map((fabric, index) => <li key={fabric.id} className="flex items-center gap-1">
      <button type="button" aria-pressed={library.selected === fabric.id} onClick={() => library.select(fabric.id)} className={`flex min-w-0 flex-1 items-center gap-2 rounded p-2 text-xs ${library.selected === fabric.id ? "bg-select/15 ring-1 ring-select/60" : "hover:bg-surface-2"}`}>
        <span className="size-4 shrink-0 rounded border border-line" style={{ background: fabric.hex }} />
        <span className="truncate">{t.tools.fabricNumber.replace("{n}", String(index + 1))} · {t.studio.material.names[fabric.fabric]}</span>
      </button>
      {index > 0 && <ToolButton label={t.tools.deleteFabric} onClick={() => library.remove(fabric.id)}><Trash2 className="size-3.5" /></ToolButton>}
    </li>)}</ul>
    <button type="button" disabled={library.additional.length >= 30} onClick={() => library.add()} className="flex items-center gap-2 text-xs text-accent-strong"><Plus className="size-4" />{t.tools.addFabric}</button>
    <div className="space-y-2 border-t border-line pt-2">{pieces.map((piece) => <div key={piece.id} className="space-y-1">
      <p className="text-xs text-ink-2">{t.pattern.pieces[piece.id]}</p>
      <PieceFabricSelect value={library.assignments[piece.id]} fabrics={library.additional} onChange={(id) => library.assign(piece.id, id)} />
    </div>)}</div>
  </div>;
}
