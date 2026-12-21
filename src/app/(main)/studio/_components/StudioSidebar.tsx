import type { ViewMode } from "@/types/garment3d";
import type { TrimSelection } from "@/types/studioTrims";
import { useRegisterCommands } from "../_features/useRegisterCommands";
import TrimsPanel from "./TrimsPanel";
import type { FabricDye, FabricId } from "@/types/fabric";
import type { Colourways } from "@/types/colourways";
import type { AvatarGirths, MannequinLook, MannequinSettings } from "@/types/garment3d";
import { useState } from "react";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { LibraryItem } from "../_features/libraryItemSchema";
import type { ProjectFile } from "../_features/projectFileSchema";
import type { GarmentSpec, GarmentKind, MeasurementKey, PromptTag, SewingStep, StyleOptions, Wearer, YardageEstimate } from "@/types/pattern";
import AvatarPanel from "./AvatarPanel";
import CustomizePanel from "./CustomizePanel";
import LibraryPanel from "./LibraryPanel";
import MeasurePanel from "./MeasurePanel";
import PromptAnalyzer from "./PromptAnalyzer";
import SewingPanel from "./SewingPanel";
import SidebarTabs, { type SidebarTab } from "./SidebarTabs";
import FabricLibrary from "./FabricLibrary";
import PrintStep, { type PatternSavers } from "./PrintStep";
import StepPanel from "./StepPanel";
import type { StudioGuide } from "../_features/useStudioStep";

type StudioSidebarProps = {
  spec: GarmentSpec;
  steps: SewingStep[];
  yardage: YardageEstimate;
  dye: FabricDye;
  colourways: Colourways;
  material: FabricId;
  mannequin: MannequinSettings;
  look: MannequinLook;
  analyzer: {
    prompt: string;
    tags: PromptTag[];
    isAnalyzing: boolean;
    setPrompt: (value: string) => void;
    analyze: () => void;
    applyPreset: (spec: GarmentSpec, prompt: string) => void;
  };
  wearer: Wearer | null;
  onKind: (garment: GarmentKind) => void;
  onMeasurement: (key: MeasurementKey, value: number) => void;
  onOpenMeasureDialog: () => void;
  onStyle: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
  onDye: (change: Partial<FabricDye>) => void;
  onMaterial: (value: FabricId) => void;
  onMannequin: (change: Partial<MannequinSettings>) => void;
  onResetAvatar: () => void;
  onSizeToAvatar: (girths: AvatarGirths) => void;
  onLook: (look: MannequinLook) => void;
  library: { recent: ProjectFile[]; load: (item: LibraryItem) => void };
  /** The Objects + Property Editor panel: beside the windows from md up, under the Library tab on phones. */
  fabricPanel: React.ReactNode;
  /** On desktops the panel beside the rail can be folded away (View menu, or the open tab's icon). */
  isOpen: boolean;
  onToggle: () => void;
  /** In the guided studio this column is the current step's one panel, and the rail is gone. */
  guide: StudioGuide;
  savers: PatternSavers;
  onViewMode: (mode: ViewMode) => void;
  trimSelection: TrimSelection;
};

export default function StudioSidebar(props: StudioSidebarProps) {
  const { spec, analyzer } = props;
  const kind = garmentKind(spec);
  const { girths = { bust: spec.measurements.chest, waist: spec.measurements.waist, hip: spec.measurements.hip } } = props.mannequin;
  const { chest, waist, hip } = spec.measurements;
  // Only the girths the garment is drafted from count: a skirt has no chest.
  const fitsAvatar = (kind === "skirt" || kind === "pants" || chest === girths.bust) && waist === girths.waist && hip === girths.hip;
  const [tab, setTab] = useState<SidebarTab>("library");
  useRegisterCommands({ "panel.trims": { isEnabled: !props.guide.isGuided, run: () => { setTab("trims"); if (!props.isOpen) props.onToggle(); } } });
  const select = (next: SidebarTab) => {
    if (props.isOpen && next !== tab) return setTab(next);
    setTab(next);
    props.onToggle();
  };

  const describe = <PromptAnalyzer prompt={analyzer.prompt} tags={analyzer.tags} isAnalyzing={analyzer.isAnalyzing} onPromptChange={analyzer.setPrompt} onAnalyze={analyzer.analyze} />;
  const customize = (show?: "shape" | "colour") => <CustomizePanel kind={kind} onKind={props.onKind} style={spec.style} dye={props.dye} onChange={props.onStyle} onDye={props.onDye} show={show} />;
  const measure = <MeasurePanel kind={kind} measurements={spec.measurements} wearer={props.wearer} onChange={props.onMeasurement} onOpenDialog={props.onOpenMeasureDialog} onSizeToAvatar={fitsAvatar ? undefined : () => props.onSizeToAvatar(girths)} />;
  const { guide } = props;
  if (guide.isGuided) return (
    <StepPanel guide={guide}>
      {guide.step === "style" && <>{customize("shape")}{describe}</>}
      {guide.step === "size" && measure}
      {guide.step === "fabric" && <>{customize("colour")}<div className="p-4"><FabricLibrary value={props.material} dye={props.dye} onChange={props.onMaterial} hasNames /></div></>}
      {guide.step === "print" && <PrintStep savers={props.savers} kind={kind} steps={props.steps} yardage={props.yardage} />}
    </StepPanel>
  );

  return (
    <aside className="flex flex-col border-line bg-surface lg:min-h-0 lg:flex-row lg:border-r">
      <SidebarTabs active={tab} isOpen={props.isOpen} onSelect={select} />
      <div role="tabpanel" className={`lg:w-[280px] lg:overflow-y-auto lg:border-l lg:border-line ${props.isOpen ? "" : "lg:hidden"}`}>
        {tab === "library" && <LibraryPanel onViewMode={props.onViewMode} spec={spec} selection={props.trimSelection} material={props.material} mannequin={props.mannequin} dye={props.dye} library={props.library} />}
        {tab === "library" && <div className="md:hidden">{props.fabricPanel}</div>}
        {tab === "trims" && <TrimsPanel onViewMode={props.onViewMode} spec={spec} selection={props.trimSelection} />}
        {tab === "customize" && describe}
        {tab === "customize" && customize()}
        {tab === "measure" && measure}
        {tab === "avatar" && <AvatarPanel spec={spec} needsLegs={kind === "pants"} mannequin={props.mannequin} girths={girths} look={props.look} onChange={props.onMannequin} onLook={props.onLook} onReset={props.onResetAvatar} />}
        {tab === "sewing" && <SewingPanel kind={kind} steps={props.steps} yardage={props.yardage} />}
      </div>
    </aside>
  );
}
