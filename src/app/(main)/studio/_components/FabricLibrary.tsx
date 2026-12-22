import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricId } from "@/types/fabric";
import FabricSwatch from "./FabricSwatch";

/** `hasNames`: a wider panel (the guided Fabric step) shows each swatch's name under it. `deelIn3d`: a deel's 3D cloths; the rest are dimmed. */
type FabricLibraryProps = { value: FabricId; dye: FabricDye; onChange: (fabric: FabricId) => void; hasNames?: boolean; deelIn3d?: readonly FabricId[] };

/** The fabrics to choose from as CLO's library shows them: a swatch of each, in the garment's colours, with its name. */
export default function FabricLibrary({ value, dye, onChange, hasNames = false, deelIn3d }: FabricLibraryProps) {
  const t = useDictionary().studio.material;
  return (
    <div className="space-y-2">
      {deelIn3d && <p className="text-[11.5px] leading-snug text-ink-3">{t.deelNot3d}</p>}
      <div role="radiogroup" aria-label={t.label} className={`grid gap-1 max-md:grid-cols-3 max-md:gap-2 ${hasNames ? "grid-cols-4 gap-y-2" : "grid-cols-6"}`}>
        {(Object.keys(FABRIC_PRESETS) as FabricId[]).map((fabric) => (
          <button key={fabric} type="button" role="radio" aria-checked={fabric === value} title={`${t.names[fabric]}: ${t.descriptions[fabric]}${deelIn3d && !deelIn3d.includes(fabric) ? `\n${t.deelNot3d}` : ""}`} aria-label={t.names[fabric]} onClick={() => onChange(fabric)}
            className={`flex flex-col justify-start gap-1 self-start rounded-md p-1 text-left transition ${fabric === value ? "bg-select/15 ring-1 ring-select" : "hover:bg-surface-2"} ${deelIn3d && !deelIn3d.includes(fabric) ? "opacity-45" : ""}`}>
            <FabricSwatch weave={FABRIC_PRESETS[fabric].weave} dye={dye} size="large" />
            <span className={`block truncate text-[10.5px] leading-tight text-ink-2 max-md:line-clamp-2 max-md:whitespace-normal ${hasNames ? "line-clamp-2 whitespace-normal" : "md:sr-only"}`}>{t.names[fabric]}</span>
          </button>
        ))}
      </div>
      {hasNames
        ? <p className="text-[12px] leading-snug text-ink-2"><span className="font-semibold text-ink">{t.names[value]}</span>: {t.descriptions[value]}</p>
        : <p className="truncate text-[12px] text-ink" title={t.descriptions[value]}>{t.names[value]}</p>}
    </div>
  );
}
