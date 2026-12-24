import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ViewMode } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import type { TrimSelection } from "@/types/studioTrims";
import AdvancedNote from "./AdvancedNote";
import PanelSection from "./PanelSection";
import StepAdvanced from "./StepAdvanced";
import TrimsPanel from "./TrimsPanel";

type StyleAdvancedProps = {
  layers: React.ReactNode; spec: GarmentSpec; trimSelection: TrimSelection; onViewMode: (mode: ViewMode) => void;
  /** How the fabric behaves, a fabric for one piece, free mode (the Fabric step's until D-103). */
  fabric: React.ReactNode;
};

/**
 * The Style step's «Нарийвчилсан» (D-102): garments worn with this one (Pro's Object Browser), belts, ties and zips (Pro's Trims
 * tab), and since D-103 the fabric's rarer choices (`FabricSections`).
 */
export default function StyleAdvanced({ layers, spec, trimSelection, onViewMode, fabric }: StyleAdvancedProps) {
  const s = useDictionary().steps, m = s.more;
  return (
    <StepAdvanced title={s.advanced} hint={s.advancedHints.style}>
      <PanelSection title={m.layers}>
        <AdvancedNote>{m.layersHint}</AdvancedNote>
        <div className="-mx-2">{layers}</div>
      </PanelSection>
      <PanelSection title={m.trims}>
        <div className="-mx-3 -my-3"><TrimsPanel onViewMode={onViewMode} spec={spec} selection={trimSelection} /></div>
      </PanelSection>
      {fabric}
    </StepAdvanced>
  );
}
