import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { SewingStep } from "@/types/pattern";
import PanelSection from "./PanelSection";
import SewingStepsList from "./SewingStepsList";

/** The order to sew the garment in, on the Try sewing step (D-103); the fabric to buy is on the Pattern step (`FabricNeededSection`). */
export default function SewingPanel({ steps }: { steps: SewingStep[] }) {
  const t = useDictionary().sewing;
  return (
    <PanelSection title={fillTemplate(t.guideTitle, { count: steps.length })}>
      <SewingStepsList steps={steps} />
    </PanelSection>
  );
}
