import { useId } from "react";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";

type FabricSelectorProps = { value: FabricId; onChange: (value: FabricId) => void; patternHint?: string };

export default function FabricSelector({ value, onChange, patternHint }: FabricSelectorProps) {
  const id = useId();
  const t = useDictionary().studio.material;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="sr-only">{t.label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value as FabricId)}
        className="w-full rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-[13px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-describedby={`${id}-description`}>
        {(Object.keys(FABRIC_PRESETS) as FabricId[]).map(material => <option key={material} value={material}>{t.names[material]}</option>)}
      </select>
      <p id={`${id}-description`} className="text-[12px] leading-relaxed text-ink-2">{t.descriptions[value]}</p>
      <p className="text-[11px] leading-relaxed text-ink-3">{patternHint ?? t.hint}</p>
    </div>
  );
}
