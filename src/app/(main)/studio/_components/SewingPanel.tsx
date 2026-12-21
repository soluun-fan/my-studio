import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { SewingStep, YardageEstimate } from "@/types/pattern";
import { yardageNote } from "../_features/yardageNote";
import AlsoNeededList from "./AlsoNeededList";
import PanelSection from "./PanelSection";
import SewingStepsList from "./SewingStepsList";
import YardageCard from "./YardageCard";

type SewingPanelProps = { steps: SewingStep[]; yardage: YardageEstimate };

export default function SewingPanel({ steps, yardage }: SewingPanelProps) {
  const t = useDictionary().sewing;

  return (
    <>
      <PanelSection title={t.fabricTitle}>
        <YardageCard
          yardage={yardage}
          note={yardageNote(yardage, t)}
        />
        {yardage.alsoNeeded && <AlsoNeededList notions={yardage.alsoNeeded} />}
      </PanelSection>
      <PanelSection title={fillTemplate(t.guideTitle, { count: steps.length })}>
        <SewingStepsList steps={steps} />
      </PanelSection>
    </>
  );
}
