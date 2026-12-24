import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern, GarmentKind, YardageEstimate } from "@/types/pattern";
import { fabricToBuy } from "../_features/fabricToBuy";
import { lengthValue } from "../_features/lengthValue";
import { useStudioSettings } from "../_features/useStudioSettings";
import AlsoNeededList from "./AlsoNeededList";
import ContrastClothList from "./ContrastClothList";
import PanelSection from "./PanelSection";
import YardageCard from "./YardageCard";

/** The fabric to buy for the pattern, on the Pattern step (D-103), with cloths in other colours and the trims bought beside it. */
export default function FabricNeededSection({ kind, pattern, yardage, material }: { kind: GarmentKind; pattern: DraftedPattern; yardage: YardageEstimate; material: FabricId }) {
  const { steps: { more: m }, prints, pattern: { units: unitNames } } = useDictionary(), { units } = useStudioSettings();
  const rib = kind === "skirt" || kind === "pants" ? m.waistbandRib : kind === "vest" ? "" : m.neckRib;
  return (
    <PanelSection title={m.toBuy}>
      <YardageCard lengthCm={fabricToBuy(pattern.pieces, material, yardage).lengthCm}
        note={[fillTemplate(m.fabricWidth, { width: lengthValue(yardage.fabricWidthCm, units, 0), unit: unitNames[units] }), rib].filter(Boolean).join(" · ")} />
      {yardage.printExtraCm && <p className="mt-2 text-[12px] text-ink-2" data-print-extra="true">{fillTemplate(prints.extraFabric, { length: yardage.printExtraCm.toFixed(0) })}</p>}
      {yardage.contrast && <ContrastClothList cloths={yardage.contrast} />}
      {yardage.alsoNeeded && <AlsoNeededList notions={yardage.alsoNeeded} />}
    </PanelSection>
  );
}
