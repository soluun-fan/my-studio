"use client";

import { LayoutGrid } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern } from "@/types/pattern";
import { useCommandStates } from "../_features/useCommandStates";
import { useCommandStore } from "../_features/useCommandStore";
import AdvancedNote from "./AdvancedNote";
import AdvancedToggle from "./AdvancedToggle";
import MarkerWindow from "./MarkerWindow";
import PanelSection from "./PanelSection";
import PatternChecks from "./PatternChecks";
import StepAdvanced from "./StepAdvanced";

type PatternAdvancedProps = {
  pattern: DraftedPattern; material: FabricId;
  /** Pro's Object Browser lists and Property Editor top: the selected piece, the pieces, the seams. */
  objects: { selected: React.ReactNode; pieces: React.ReactNode; seams: React.ReactNode };
};

/** The Pattern step's «Нарийвчилсан» (D-103; the Print step's until then): the marker, the selected piece, the pieces and seams. */
export default function PatternAdvanced({ pattern, material, objects }: PatternAdvancedProps) {
  const s = useDictionary().steps, m = s.more;
  const marker = useCommandStates()["pattern.marker"], store = useCommandStore();
  return (
    <StepAdvanced title={s.advanced} hint={s.advancedHints.pattern}>
      <PanelSection title={m.checks}><PatternChecks pattern={pattern} material={material} /></PanelSection>
      <PanelSection title={m.marker}>
        <AdvancedToggle icon={LayoutGrid} label={m.marker} hint={m.markerHint} disabled={!marker?.isEnabled} onClick={() => store.run("pattern.marker")} />
      </PanelSection>
      <MarkerWindow pieces={pattern.pieces} material={material} />
      {objects.selected}
      <PanelSection title={m.pieces}>
        <AdvancedNote>{m.piecesHint}</AdvancedNote>
        <div className="-mx-2">{objects.pieces}</div>
      </PanelSection>
      <PanelSection title={m.seams}><div className="-mx-2">{objects.seams}</div></PanelSection>
    </StepAdvanced>
  );
}
