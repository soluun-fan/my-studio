import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricId } from "@/types/fabric";
import AdvancedNote from "./AdvancedNote";
import FabricLibrary from "./FabricLibrary";
import PanelSection from "./PanelSection";

type PieceFabricSectionProps = {
  /** The selected drafted piece's name, or null when none is selected. */
  label: string | null;
  material: FabricId; fabric?: FabricId; dye: FabricDye; onFabric: (fabric: FabricId | null) => void;
};

/** A fabric for one piece (CLO's fabric per pattern piece), under the Fabric step's «Нарийвчилсан»: the garment's own, or another as a picture card. */
export default function PieceFabricSection({ label, material, fabric, dye, onFabric }: PieceFabricSectionProps) {
  const t = useDictionary(), m = t.steps.more, p = t.properties, names = t.studio.material.names;
  const chip = (isActive: boolean) => `h-8 rounded border px-3 text-[12.5px] font-medium transition ${isActive ? "border-accent bg-accent-soft text-ink" : "border-line bg-surface-2 text-ink-2 hover:border-line-strong hover:text-ink"}`;
  return (
    <PanelSection title={m.pieceFabric}>
      {!label ? <AdvancedNote>{m.pieceFabricHint}</AdvancedNote> : (
        <>
          <p className="text-[13px] text-ink-2">{p.piece}: <span className="font-semibold text-ink">{label}</span></p>
          <button type="button" aria-pressed={!fabric} onClick={() => onFabric(null)} className={chip(!fabric)}>{p.garmentFabric.replace("{name}", names[material])}</button>
          <FabricLibrary value={fabric ?? material} dye={dye} onChange={(next) => onFabric(next === material ? null : next)} hasNames />
        </>
      )}
    </PanelSection>
  );
}
