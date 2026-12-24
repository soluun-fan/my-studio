import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye } from "@/types/fabric";
import type { SewingStep } from "@/types/pattern";
import FabricDyeSection from "./FabricDyeSection";
import PanelSection from "./PanelSection";
import PrintLayoutSection from "./PrintLayoutSection";
import SewingPanel from "./SewingPanel";

type SewStepBodyProps = { dye: FabricDye; onDye: (change: Partial<FabricDye>) => void; piecePrint?: React.ReactNode; steps: SewingStep[] };

/**
 * Step 4, trying it sewn (D-103): the 3D view sews the garment by itself and shows the fit map; here the colour and print (the
 * Fabric step's until then), each piece's own colour, how the print lies on the pattern, and the order to sew it in.
 */
export default function SewStepBody({ dye, onDye, piecePrint, steps }: SewStepBodyProps) {
  const t = useDictionary().steps;
  return (
    <>
      <PanelSection title={t.colour}><FabricDyeSection dye={dye} onDye={onDye} /></PanelSection>
      {piecePrint}
      <div className="p-4"><PrintLayoutSection /></div>
      <SewingPanel steps={steps} />
    </>
  );
}
