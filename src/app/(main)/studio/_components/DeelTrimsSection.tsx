import { useContext } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { ClothLookContext } from "../_features/ClothLookContext";
import { deelTrimsOf, type DeelTrims } from "../_features/deelTrimsOf";
import { withDeelTrim } from "../_features/withDeelTrim";
import PanelSection from "./PanelSection";
import PillGroup from "./PillGroup";

const EDGINGS = ["none", "contrast"] as const, KNOTS = ["knots", "none"] as const, CUFFS = ["plain", "contrast", "pointed"] as const;

/**
 * A deel's trims on the Style step: its edging (эмжээр) in its own cloth or a contrast, its knot buttons (сампин) or none, its
 * cuff plain, in a contrast colour or the цомбон cuff. Each pick is one change of the design, so it undoes and is saved with it;
 * the colours themselves are picked in Parts & colours.
 */
export default function DeelTrimsSection() {
  const look = useContext(ClothLookContext), dictionary = useDictionary(), t = dictionary.partColours;
  if (!look) return null;
  const trims = deelTrimsOf(look.spec), hex = look.dye.hex;
  const choose = (choice: Partial<DeelTrims>) => look.setSpec((spec) => withDeelTrim(spec, choice, hex));
  return (
    <PanelSection title={t.trims} hint={t.trimsHint}>
      <div className="space-y-3" data-deel-trims="true">
        <PillGroup label={t.edging} value={trims.edging} onChange={(edging) => choose({ edging })} options={EDGINGS.map((value) => ({ value, label: t.edgings[value] }))} />
        <PillGroup label={t.knots} value={trims.knots} onChange={(knots) => choose({ knots })} options={KNOTS.map((value) => ({ value, label: t.knotChoices[value] }))} />
        <PillGroup label={t.cuff} value={trims.cuff} onChange={(cuff) => choose({ cuff })} options={CUFFS.map((value) => ({ value, label: t.cuffs[value] }))} />
        {trims.cuff === "pointed" && <p className="text-[12px] text-ink-3">{dictionary.studio.customize.deelCuffHint}</p>}
      </div>
    </PanelSection>
  );
}
