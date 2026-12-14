import { BookOpen } from "lucide-react";
import { useMemo, useState } from "react";
import { BODY_HEIGHT_CM } from "@/lib/constants";
import { deelSpecOf } from "@/lib/deel/deelSpecOf";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricId } from "@/types/fabric";
import type { MannequinLook, MannequinSettings, ViewMode } from "@/types/garment3d";
import type { useDeelInput } from "../_features/useDeelInput";
import type { usePieceSelection } from "../_features/usePieceSelection";
import DeelDrawings from "./DeelDrawings";
import DeelGuide, { type DeelGuideTab } from "./DeelGuide";
import DeelMeasureDialog from "./DeelMeasureDialog";
import DeelForm from "./DeelForm";
import FabricSelector from "./FabricSelector";
import FabricSwatches from "./FabricSwatches";
import GarmentPanel from "./GarmentPanel";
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
  /** The photo the deel was read from (beside the views), and whether to ask the measurements before anything else. */
  photo: string | null;
  measureFirst: boolean;
  look: DeelLook;
  /** The wearer's waist (cm): the deel form has none, the mannequin needs one. */
  waist: number;
  viewMode: ViewMode;
  selection: ReturnType<typeof usePieceSelection>;
  /** The photo the deel was read from, when it came from one. */
  reference?: React.ReactNode;
};

/** The studio with the deel picked: its measurements, fabric and mannequin on the left; the deel in 3D and its drafted block. */
export default function DeelWorkspace({ deel, photo, measureFirst, look, waist, viewMode, selection, reference }: DeelWorkspaceProps) {
  const dictionary = useDictionary();
  const { customize, material: materialText, mannequin: mannequinText } = dictionary.studio;
  const { entry, valid, draft, isEntryValid, setMeasurement, setOption } = deel;
  // Only a new valid entry or waist asks for a new drape.
  const spec = useMemo(() => deelSpecOf(valid, waist), [valid, waist]);
  const [isMeasuring, setIsMeasuring] = useState(measureFirst);
  const [guideTab, setGuideTab] = useState<DeelGuideTab | null>(null);

  return (
    <div className="flex flex-1 flex-col-reverse lg:grid lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="flex flex-col border-line bg-surface lg:min-h-0 lg:overflow-y-auto lg:border-r">
        <section className="border-b border-line px-3 py-3">
          <h2 className="text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">{customize.kinds.deel}</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-3">{dictionary.deel.lead}</p>
          <button
            type="button"
            onClick={() => setGuideTab("measure")}
            className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-accent/60 bg-accent/10 px-3 py-2 text-[13px] font-semibold text-ink transition hover:bg-accent/20"
          >
            <BookOpen aria-hidden className="size-4 shrink-0 text-accent-strong" strokeWidth={1.8} />
            {dictionary.deelGuide.open}
          </button>
        </section>
        <div className="px-3 py-4">
          <DeelForm
            text={dictionary.deel}
            helpLabel={dictionary.deelGuide.help}
            onHelp={() => setGuideTab("measure")}
            entry={entry}
            isEntryValid={isEntryValid}
            setMeasurement={setMeasurement}
            setOption={setOption}
          />
        </div>
        <PanelSection title={materialText.label}>
          <FabricSelector value={look.material} onChange={look.onMaterial} isKnitPattern={false} />
        </PanelSection>
        <PanelSection title={customize.fabric} hint={customize.fabricHint}>
          <FabricSwatches value={look.dye.hex} onChange={(hex) => look.onDye({ hex })} names={customize.fabricColors} ownColor={customize.ownColor} />
        </PanelSection>
        <PanelSection title={mannequinText.label}>
          <MannequinDisplayControls
            needsLegs={false}
            mannequin={look.mannequin}
            look={look.display}
            onChange={look.onMannequin}
            onLook={look.onDisplay}
          />
        </PanelSection>
      </aside>

      <div className="relative flex flex-col lg:min-h-0 lg:flex-row lg:divide-x lg:divide-line">
        {/* Nothing is draped before the measurements are in. */}
        {viewMode !== "pattern" && !isMeasuring && (
          <GarmentPanel mannequin={look.mannequin} material={look.material} look={look.display} spec={spec} dye={look.dye} selection={selection} deelStyle={deel.style} />
        )}
        <DeelDrawings draft={draft} input={valid} colour={look.dye.hex} isHidden={viewMode === "3d"} />
        {reference}
      </div>
      {isMeasuring && (
        <DeelMeasureDialog
          hasPhoto={photo !== null}
          onHelp={() => setGuideTab("measure")}
          onDone={({ height, measurements }) => {
            deel.setMeasurements(measurements);
            // The mannequin comes in whole steps of height (cm).
            look.onMannequin({ height: Math.round(height / BODY_HEIGHT_CM.step) * BODY_HEIGHT_CM.step });
            setIsMeasuring(false);
          }}
        />
      )}
      {guideTab && <DeelGuide tab={guideTab} onTab={setGuideTab} onClose={() => setGuideTab(null)} />}
    </div>
  );
}
