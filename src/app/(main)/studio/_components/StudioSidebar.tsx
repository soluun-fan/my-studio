import type { FabricDye, FabricId } from "@/types/fabric";
import type { Colourways } from "@/types/colourways";
import type { MannequinLook, MannequinSettings } from "@/types/garment3d";
import { useState } from "react";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentSpec, GarmentKind, MeasurementKey, PromptTag, SewingStep, StyleOptions, Wearer, YardageEstimate } from "@/types/pattern";
import CustomizePanel from "./CustomizePanel";
import MeasurePanel from "./MeasurePanel";
import PromptAnalyzer from "./PromptAnalyzer";
import SewingPanel from "./SewingPanel";
import SidebarTabs, { type SidebarTab } from "./SidebarTabs";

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
  onLook: (look: MannequinLook) => void;
  /** Studio AI from a photo (try-on, then pattern), above the description box. */
  tryOnCard?: React.ReactNode;
  /** The piece picked on the garment or the pattern: shown under the tabs, never over the model. */
  pieceCard?: React.ReactNode;
};

export default function StudioSidebar(props: StudioSidebarProps) {
  const { spec, analyzer } = props;
  const kind = garmentKind(spec);
  const [tab, setTab] = useState<SidebarTab>("measure");

  return (
    <aside className="flex flex-col border-line bg-surface lg:min-h-0 lg:border-r">
      <SidebarTabs active={tab} onSelect={setTab} />
      <div role="tabpanel" className="lg:flex-1 lg:overflow-y-auto">
        {tab === "describe" && props.tryOnCard}
        {tab === "describe" && (
          <PromptAnalyzer
            prompt={analyzer.prompt}
            tags={analyzer.tags}
            isAnalyzing={analyzer.isAnalyzing}
            onPromptChange={analyzer.setPrompt}
            onAnalyze={analyzer.analyze}
            onPreset={analyzer.applyPreset}
          />
        )}
        {tab === "customize" && (
          <CustomizePanel kind={kind} onKind={props.onKind} material={props.material} onMaterial={props.onMaterial} mannequin={props.mannequin} onMannequin={props.onMannequin} look={props.look} onLook={props.onLook} style={spec.style} dye={props.dye} colourways={props.colourways} onChange={props.onStyle} onDye={props.onDye} />
        )}
        {tab === "measure" && <MeasurePanel kind={kind} measurements={spec.measurements} wearer={props.wearer} onChange={props.onMeasurement} onOpenDialog={props.onOpenMeasureDialog} />}
        {tab === "sewing" && <SewingPanel kind={kind} steps={props.steps} yardage={props.yardage} />}
      </div>
      {props.pieceCard}
    </aside>
  );
}
