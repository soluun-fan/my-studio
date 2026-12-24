import { useState } from "react";
import type { ViewMode, AvatarGirths, MannequinSettings } from "@/types/garment3d";
import type { TrimSelection } from "@/types/studioTrims";
import type { ClothPieceId } from "@/types/freePiece";
import type { FabricDye, FabricId, FabricTuning } from "@/types/fabric";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { DEEL_DRAPE_FABRICS } from "@/lib/deel/deelDrapeFabrics";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { LibraryItem } from "../_features/libraryItemSchema";
import type { ProjectFile } from "../_features/projectFileSchema";
import type { DraftedPattern, GarmentSpec, MeasurementKey, SewingStep, StyleOptions, Wearer, YardageEstimate } from "@/types/pattern";
import CustomizePanel from "./CustomizePanel";
import MeasurePanel from "./MeasurePanel";
import FabricLibrary from "./FabricLibrary";
import PanelSection from "./PanelSection";
import PatternStepBody from "./PatternStepBody";
import PrintStep, { type PatternSavers } from "./PrintStep";
import SewStepBody from "./SewStepBody";
import StepPanel from "./StepPanel";
import GarmentPicker from "./GarmentPicker";
import StyleAdvanced from "./StyleAdvanced";
import SizeAdvanced from "./SizeAdvanced";
import FabricSections from "./FabricSections";
import PrintAdvanced from "./PrintAdvanced";
import RecentProjects from "./RecentProjects";
import type { StudioGuide } from "../_features/useStudioStep";

type StudioSidebarProps = {
  spec: GarmentSpec;
  pattern: DraftedPattern;
  steps: SewingStep[];
  yardage: YardageEstimate;
  dye: FabricDye;
  material: FabricId;
  mannequin: MannequinSettings;
  wearer: Wearer | null;
  onMeasurement: (key: MeasurementKey, value: number) => void;
  onOpenMeasureDialog: () => void;
  onStyle: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
  onDye: (change: Partial<FabricDye>) => void;
  /** The selected piece's own colour and print (D-72), shown in the Try sewing step. */
  piecePrint?: React.ReactNode;
  onMaterial: (value: FabricId) => void;
  onMannequin: (change: Partial<MannequinSettings>) => void;
  onResetAvatar: () => void;
  onSizeToAvatar: (girths: AvatarGirths) => void;
  library: { recent: ProjectFile[]; load: (item: LibraryItem) => void };
  /** What Pro mode's columns held, now under each step's «Нарийвчилсан» (D-102). */
  advanced: {
    layers: React.ReactNode;
    objects: { selected: React.ReactNode; pieces: React.ReactNode; seams: React.ReactNode };
    projectActions: React.ReactNode;
    tuning?: FabricTuning; onProperty: (key: keyof FabricTuning, value: number) => void; onResetTuning: () => void;
    piece: { label: string | null; fabric?: FabricId; onFabric: (fabric: FabricId | null) => void };
  };
  guide: StudioGuide;
  savers: PatternSavers;
  onViewMode: (mode: ViewMode) => void;
  piecePick: { selected: ClothPieceId | null; onSelect: (piece: ClothPieceId) => void };
  trimSelection: TrimSelection;
};

/**
 * The studio's one panel (D-102): the current step's controls, then its «Нарийвчилсан», closed until asked for. Five steps (D-103):
 * the fabric type sits on Style, its colour and print on Try sewing, the checks on Pattern; Print only prints and downloads.
 */
export default function StudioSidebar(props: StudioSidebarProps) {
  const { spec, guide, advanced } = props;
  const kind = garmentKind(spec);
  const { girths = { bust: spec.measurements.chest, waist: spec.measurements.waist, hip: spec.measurements.hip } } = props.mannequin;
  const { chest, waist, hip } = spec.measurements;
  // Only the girths the garment is drafted from count: a skirt has no chest.
  const fitsAvatar = (kind === "skirt" || kind === "pants" || chest === girths.bust) && waist === girths.waist && hip === girths.hip;
  const [isPicking, setIsPicking] = useState(false);
  const dictionary = useDictionary(), kindNames = dictionary.studio.customize.kinds;
  const isPickingGarment = isPicking && guide.step === "style";

  return (
    <StepPanel guide={guide} garment={{ name: kindNames[kind], onChange: () => setIsPicking(true) }}>
      {isPickingGarment && <GarmentPicker spec={spec} mannequin={props.mannequin} dye={props.dye} library={props.library} onDone={() => setIsPicking(false)} />}
      {guide.step === "style" && !isPickingGarment && <>
        <CustomizePanel kind={kind} style={spec.style} onChange={props.onStyle} />
        <PanelSection title={dictionary.steps.fabricType}><FabricLibrary value={props.material} dye={props.dye} onChange={props.onMaterial} hasNames deelIn3d={kind === "deel" ? DEEL_DRAPE_FABRICS : undefined} /></PanelSection>
        <StyleAdvanced key="style" layers={advanced.layers} spec={spec} trimSelection={props.trimSelection} onViewMode={props.onViewMode}
          fabric={<FabricSections material={props.material} dye={props.dye} tuning={advanced.tuning} onProperty={advanced.onProperty} onReset={advanced.onResetTuning} piece={advanced.piece} />} />
      </>}
      {guide.step === "size" && <>
        <MeasurePanel kind={kind} measurements={spec.measurements} wearer={props.wearer} onChange={props.onMeasurement} onOpenDialog={props.onOpenMeasureDialog} onSizeToAvatar={fitsAvatar ? undefined : () => props.onSizeToAvatar(girths)} />
        <SizeAdvanced key="size" spec={spec} needsLegs={kind === "pants"} mannequin={props.mannequin} girths={girths} dye={props.dye} onMannequin={props.onMannequin} onResetAvatar={props.onResetAvatar} onLoad={props.library.load} />
      </>}
      {guide.step === "pattern" && <PatternStepBody kind={kind} pattern={props.pattern} yardage={props.yardage} material={props.material} objects={advanced.objects} pick={props.piecePick} />}
      {guide.step === "sew" && <SewStepBody dye={props.dye} onDye={props.onDye} piecePrint={props.piecePrint} steps={props.steps} />}
      {guide.step === "print" && <>
        <PrintStep savers={props.savers} />
        <PrintAdvanced key="print" projectActions={<>{advanced.projectActions}<RecentProjects spec={spec} mannequin={props.mannequin} dye={props.dye} library={props.library} /></>} />
      </>}
    </StepPanel>
  );
}
