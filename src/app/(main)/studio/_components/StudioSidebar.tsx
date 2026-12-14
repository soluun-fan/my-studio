import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import { useState } from "react";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { DraftedPattern, GarmentKind, GarmentSpec, PieceId, MeasurementKey, PromptTag, SewingStep, StyleOptions, Wearer, YardageEstimate } from "@/types/pattern";
import CustomizePanel from "./CustomizePanel";
import MeasurePanel from "./MeasurePanel";
import PieceBrowser from "./PieceBrowser";
import PromptAnalyzer from "./PromptAnalyzer";
import SewingPanel from "./SewingPanel";
import SidebarTabs, { type SidebarTab } from "./SidebarTabs";

type StudioSidebarProps = {
  spec: GarmentSpec;
  pattern: DraftedPattern;
  selectedPiece: PieceId | null;
  onSelectPiece: (piece: PieceId | null) => void;
  steps: SewingStep[];
  yardage: YardageEstimate;
  fabricHex: string;
  material: FabricId;
  mannequin: MannequinSettings;
  analyzer: {
    prompt: string;
    tags: PromptTag[];
    isAnalyzing: boolean;
    setPrompt: (value: string) => void;
    analyze: () => void;
    applyPreset: (spec: GarmentSpec, prompt: string) => void;
  };
  wearer: Wearer | null;
  onKind: (kind: GarmentKind) => void;
  onMeasurement: (key: MeasurementKey, value: number) => void;
  onOpenMeasureDialog: () => void;
  onStyle: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
  onFabric: (hex: string) => void;
  onMaterial: (value: FabricId) => void;
  onMannequin: (change: Partial<MannequinSettings>) => void;
};

export default function StudioSidebar(props: StudioSidebarProps) {
  const { spec, analyzer } = props;
  const kind = garmentKind(spec);
  const [tab, setTab] = useState<SidebarTab>("measure");

  return (
    <aside className="flex flex-col border-line bg-surface lg:min-h-0 lg:border-r">
      <div className="shrink-0">
        <PieceBrowser pattern={props.pattern} material={props.material} fabricHex={props.fabricHex} selectedPiece={props.selectedPiece} onSelectPiece={props.onSelectPiece} />
      </div>
      <SidebarTabs active={tab} onSelect={setTab} />
      <div role="tabpanel" className="lg:flex-1 lg:overflow-y-auto">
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
          <CustomizePanel kind={kind} onKind={props.onKind} material={props.material} onMaterial={props.onMaterial} mannequin={props.mannequin} onMannequin={props.onMannequin} style={spec.style} fabricHex={props.fabricHex} onChange={props.onStyle} onFabric={props.onFabric} />
        )}
        {tab === "measure" && <MeasurePanel kind={kind} measurements={spec.measurements} wearer={props.wearer} onChange={props.onMeasurement} onOpenDialog={props.onOpenMeasureDialog} />}
        {tab === "sewing" && <SewingPanel kind={kind} steps={props.steps} yardage={props.yardage} />}
      </div>
    </aside>
  );
}
