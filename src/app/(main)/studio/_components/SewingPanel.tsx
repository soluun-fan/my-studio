import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentKind, SewingStep, YardageEstimate } from "@/types/pattern";
import AlsoNeededList from "./AlsoNeededList";
import ContrastClothList from "./ContrastClothList";
import PanelSection from "./PanelSection";
import SewingStepsList from "./SewingStepsList";
import YardageCard from "./YardageCard";

type SewingPanelProps = { kind: GarmentKind; steps: SewingStep[]; yardage: YardageEstimate };

export default function SewingPanel({ kind, steps, yardage }: SewingPanelProps) {
  const { sewing: t, prints } = useDictionary();

  return (
    <>
      <PanelSection title={t.fabricTitle}>
        <YardageCard
          yardage={yardage}
          note={fillTemplate(kind === "skirt" || kind === "pants" ? t.yardageWaistband : kind === "vest" ? t.yardagePlain : t.yardage, { width: yardage.fabricWidthCm, fold: t.folds[yardage.layout].note, length: yardage.lengthCm.toFixed(0) })}
        />
        {yardage.printExtraCm && <p className="mt-2 text-[12px] text-ink-2" data-print-extra="true">{fillTemplate(prints.extraFabric, { length: yardage.printExtraCm.toFixed(0) })}</p>}
        {yardage.contrast && <ContrastClothList cloths={yardage.contrast} />}
        {yardage.alsoNeeded && <AlsoNeededList notions={yardage.alsoNeeded} />}
      </PanelSection>
      <PanelSection title={fillTemplate(t.guideTitle, { count: steps.length })}>
        <SewingStepsList steps={steps} />
      </PanelSection>
    </>
  );
}
