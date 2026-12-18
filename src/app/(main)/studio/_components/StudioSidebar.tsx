import type { FabricDye, FabricId } from "@/types/fabric";
import type { Colourways } from "@/types/colourways";
import type { AvatarGirths, MannequinSettings } from "@/types/garment3d";
import { useState } from "react";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { LibraryItem } from "../_features/libraryItemSchema";
import type { ProjectFile } from "../_features/projectFileSchema";
import type { GarmentSpec, MeasurementKey, SewingStep, StyleOptions, Wearer, YardageEstimate } from "@/types/pattern";
import AvatarPanel from "./AvatarPanel";
import CustomizePanel from "./CustomizePanel";
import LibraryPanel from "./LibraryPanel";
import MeasurePanel from "./MeasurePanel";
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
  wearer: Wearer | null;
  onMeasurement: (key: MeasurementKey, value: number) => void;
  onOpenMeasureDialog: () => void;
  onStyle: <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => void;
  onDye: (change: Partial<FabricDye>) => void;
  onMaterial: (value: FabricId) => void;
  onMannequin: (change: Partial<MannequinSettings>) => void;
  onResetAvatar: () => void;
  onSizeToAvatar: (girths: AvatarGirths) => void;
  library: { recent: ProjectFile[]; load: (item: LibraryItem) => void };
  /** The Objects + Property Editor panel: beside the windows from md up, under the Library tab on phones. */
  fabricPanel: React.ReactNode;
  /** File's actions, on the Library's Projects tab. */
  projectActions: React.ReactNode;
};

export default function StudioSidebar(props: StudioSidebarProps) {
  const { spec } = props;
  const kind = garmentKind(spec);
  const { girths = { bust: spec.measurements.chest, waist: spec.measurements.waist, hip: spec.measurements.hip } } = props.mannequin;
  const { chest, waist, hip } = spec.measurements;
  // Only the girths the garment is drafted from count: a skirt has no chest.
  const fitsAvatar = (kind === "skirt" || kind === "pants" || chest === girths.bust) && waist === girths.waist && hip === girths.hip;
  const [tab, setTab] = useState<SidebarTab>("library");

  return (
    <aside className="flex flex-col border-line bg-surface lg:min-h-0 lg:border-r">
      <SidebarTabs active={tab} onSelect={setTab} />
      <div role="tabpanel" className="lg:flex-1 lg:overflow-y-auto">
        {tab === "library" && <LibraryPanel spec={spec} mannequin={props.mannequin} dye={props.dye} library={props.library} projectActions={props.projectActions} />}
        {tab === "library" && <div className="md:hidden">{props.fabricPanel}</div>}
        {tab === "customize" && (
          <CustomizePanel kind={kind} style={spec.style} onChange={props.onStyle} />
        )}
        {tab === "measure" && <MeasurePanel kind={kind} measurements={spec.measurements} wearer={props.wearer} onChange={props.onMeasurement} onOpenDialog={props.onOpenMeasureDialog} onSizeToAvatar={fitsAvatar ? undefined : () => props.onSizeToAvatar(girths)} />}
        {tab === "avatar" && <AvatarPanel spec={spec} needsLegs={kind === "pants"} mannequin={props.mannequin} girths={girths} onChange={props.onMannequin} onReset={props.onResetAvatar} />}
        {tab === "sewing" && <SewingPanel kind={kind} steps={props.steps} yardage={props.yardage} />}
      </div>
    </aside>
  );
}
