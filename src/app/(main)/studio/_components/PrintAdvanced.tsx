"use client";

import { LayoutGrid } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern, YardageEstimate } from "@/types/pattern";
import { useCommandStates } from "../_features/useCommandStates";
import { useCommandStore } from "../_features/useCommandStore";
import AdvancedNote from "./AdvancedNote";
import AdvancedToggle from "./AdvancedToggle";
import MarkerWindow from "./MarkerWindow";
import PanelSection from "./PanelSection";
import PatternChecks from "./PatternChecks";
import StepAdvanced from "./StepAdvanced";

type PrintAdvancedProps = {
  pattern: DraftedPattern; yardage: YardageEstimate; material: FabricId;
  /** Pro's Object Browser lists and Property Editor top: the selected piece, the pieces, the seams. */
  objects: { selected: React.ReactNode; pieces: React.ReactNode; seams: React.ReactNode };
  /** New, open, save, save as, open photo (the Library's Projects tab in Pro mode). */
  projectActions: React.ReactNode;
};

/** The Print step's «Нарийвчилсан» (D-102): the pattern checks, the marker, the selected piece, the pieces and seams, the project file. */
export default function PrintAdvanced({ pattern, yardage, material, objects, projectActions }: PrintAdvancedProps) {
  const s = useDictionary().steps, m = s.more;
  const marker = useCommandStates()["pattern.marker"], store = useCommandStore();
  return (
    <StepAdvanced title={s.advanced} hint={s.advancedHints.print}>
      <PanelSection title={m.checks}>
        <AdvancedNote>{m.checksHint}</AdvancedNote>
        <PatternChecks pattern={pattern} yardage={yardage} material={material} />
        <AdvancedToggle icon={LayoutGrid} label={m.marker} hint={m.markerHint} disabled={!marker?.isEnabled} onClick={() => store.run("pattern.marker")} />
      </PanelSection>
      <MarkerWindow pieces={pattern.pieces} material={material} />
      {objects.selected}
      <PanelSection title={m.pieces}>
        <AdvancedNote>{m.piecesHint}</AdvancedNote>
        <div className="-mx-2">{objects.pieces}</div>
      </PanelSection>
      <PanelSection title={m.seams}><div className="-mx-2">{objects.seams}</div></PanelSection>
      <PanelSection title={m.project}>
        <AdvancedNote>{m.projectHint}</AdvancedNote>
        {projectActions}
      </PanelSection>
    </StepAdvanced>
  );
}
