import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricId } from "@/types/fabric";
import FabricSwatch from "./FabricSwatch";

type FabricLibraryProps = { value: FabricId; dye: FabricDye; onChange: (fabric: FabricId) => void };

/** The fabrics to choose from as CLO's library shows them: a swatch of each, in the garment's colours, with its name. */
export default function FabricLibrary({ value, dye, onChange }: FabricLibraryProps) {
  const t = useDictionary().studio.material;
  return (
    <div className="space-y-2">
      <div role="radiogroup" aria-label={t.label} className="grid grid-cols-4 gap-1.5 max-md:grid-cols-3 max-md:gap-2">
        {(Object.keys(FABRIC_PRESETS) as FabricId[]).map((fabric) => (
          <button key={fabric} type="button" role="radio" aria-checked={fabric === value} title={t.names[fabric]} aria-label={t.names[fabric]} onClick={() => onChange(fabric)}
            className={`space-y-1 rounded-md p-1 text-left transition ${fabric === value ? "bg-select/15 ring-1 ring-select" : "hover:bg-surface-2"}`}>
            <FabricSwatch weave={FABRIC_PRESETS[fabric].weave} dye={dye} size="large" />
            <span className="block truncate text-[10.5px] leading-tight text-ink-2 max-md:line-clamp-2 max-md:whitespace-normal">{t.names[fabric]}</span>
          </button>
        ))}
      </div>
      <p className="text-[12px] leading-relaxed text-ink-2">{t.descriptions[value]}</p>
    </div>
  );
}
