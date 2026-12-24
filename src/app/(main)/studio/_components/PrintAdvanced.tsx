import { useDictionary } from "@/lib/i18n/useDictionary";
import AdvancedNote from "./AdvancedNote";
import PanelSection from "./PanelSection";
import StepAdvanced from "./StepAdvanced";

/**
 * The Print step's «Нарийвчилсан»: the project file (new, open, save, save as, open photo) and recent projects. Since D-103 the
 * step holds only printing and downloading; the checks, marker, pieces and seams went to the Pattern step.
 */
export default function PrintAdvanced({ projectActions }: { projectActions: React.ReactNode }) {
  const s = useDictionary().steps, m = s.more;
  return (
    <StepAdvanced title={s.advanced} hint={s.advancedHints.print}>
      <PanelSection title={m.project}>
        <AdvancedNote>{m.projectHint}</AdvancedNote>
        {projectActions}
      </PanelSection>
    </StepAdvanced>
  );
}
