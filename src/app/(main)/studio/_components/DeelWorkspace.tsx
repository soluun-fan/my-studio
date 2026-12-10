import { useMemo } from "react";
import { deelSpecOf } from "@/lib/deel/deelSpecOf";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricId } from "@/types/fabric";
import type { MannequinLook, MannequinSettings, ViewMode } from "@/types/garment3d";
import type { GarmentKind } from "@/types/pattern";
import type { useDeelInput } from "../_features/useDeelInput";
import type { usePieceSelection } from "../_features/usePieceSelection";
import DeelDrawings from "./DeelDrawings";
import DeelForm from "./DeelForm";
import FabricSelector from "./FabricSelector";
import FabricSwatches from "./FabricSwatches";
import GarmentPanel from "./GarmentPanel";
import GarmentPicker from "./GarmentPicker";
import MannequinDisplayControls from "./MannequinDisplayControls";
import PanelSection from "./PanelSection";

/** How the deel is shown in 3D: the fabric, its colours, who wears it and how the mannequin looks, shared with the other garments. */
type DeelLook = {
  material: FabricId;
  dye: FabricDye;
  mannequin: MannequinSettings;
  display: MannequinLook;
  onMaterial: (value: FabricId) => void;
  onDye: (change: Partial<FabricDye>) => void;
  onMannequin: (change: Partial<MannequinSettings>) => void;
  onDisplay: (display: MannequinLook) => void;
};
type DeelWorkspaceProps = {
  deel: ReturnType<typeof useDeelInput>;
  look: DeelLook;
  /** The wearer's waist (cm): the deel form has none, the mannequin needs one. */
  waist: number;
  viewMode: ViewMode;
  selection: ReturnType<typeof usePieceSelection>;
  onGarment: (garment: GarmentKind) => void;
  /** The photo the deel was read from, when it came from one. */
  reference?: React.ReactNode;
};

/** The studio with the deel picked: its measurements, fabric and mannequin on the left; the deel in 3D and its drafted block. */
export default function DeelWorkspace({ deel, look, waist, viewMode, selection, onGarment, reference }: DeelWorkspaceProps) {
  const dictionary = useDictionary();
  const { customize, material: materialText, mannequin: mannequinText } = dictionary.studio;
  const { entry, valid, draft, isEntryValid, setMeasurement, setOption } = deel;
  // Only a new valid entry or waist asks for a new drape.
  const spec = useMemo(() => deelSpecOf(valid, waist), [valid, waist]);

  return (
    <div className="flex flex-1 flex-col-reverse lg:grid lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="flex flex-col border-line bg-surface lg:min-h-0 lg:overflow-y-auto lg:border-r">
        <PanelSection title={customize.garment} hint={dictionary.deel.lead}>
          <GarmentPicker value="deel" onChange={onGarment} />
        </PanelSection>
        <div className="px-3 py-4">
          <DeelForm text={dictionary.deel} entry={entry} isEntryValid={isEntryValid} setMeasurement={setMeasurement} setOption={setOption} />
        </div>
        <PanelSection title={materialText.label}>
          <FabricSelector value={look.material} onChange={look.onMaterial} isKnitPattern={false} />
        </PanelSection>
        <PanelSection title={customize.fabric} hint={customize.fabricHint}>
          <FabricSwatches value={look.dye.hex} onChange={(hex) => look.onDye({ hex })} names={customize.fabricColors} ownColor={customize.ownColor} />
        </PanelSection>
        <PanelSection title={mannequinText.label}>
          <MannequinDisplayControls needsLegs={false} mannequin={look.mannequin} look={look.display} onChange={look.onMannequin} onLook={look.onDisplay} />
        </PanelSection>
      </aside>

      <div className="relative flex flex-col lg:min-h-0 lg:flex-row lg:divide-x lg:divide-line">
        {viewMode !== "pattern" && <GarmentPanel mannequin={look.mannequin} material={look.material} look={look.display} spec={spec} dye={look.dye} selection={selection} />}
        <DeelDrawings draft={draft} isHidden={viewMode === "3d"} />
        {reference}
      </div>
    </div>
  );
}
