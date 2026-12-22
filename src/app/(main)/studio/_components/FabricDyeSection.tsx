import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye } from "@/types/fabric";
import FabricSwatches from "./FabricSwatches";
import PrintPicker from "./PrintPicker";

type FabricDyeSectionProps = { dye: FabricDye; onDye: (change: Partial<FabricDye>) => void };

/** One cloth's colour, its print and the print's colour (D-72): for the whole garment, or for one piece. */
export default function FabricDyeSection({ dye, onDye }: FabricDyeSectionProps) {
  const t = useDictionary().prints;
  return (
    <div className="space-y-3" data-dye-section="true">
      <div>
        <p className="mb-1.5 text-[11px] text-ink-3">{t.colour}</p>
        <FabricSwatches value={dye.hex} onChange={(hex) => onDye({ hex })} label={t.colour} />
      </div>
      <div>
        <p className="mb-1.5 text-[11px] text-ink-3">{t.print}</p>
        <PrintPicker dye={dye} onPick={(print) => onDye({ print })} />
      </div>
      {dye.print !== "plain" && (
        <div>
          <p className="mb-1.5 text-[11px] text-ink-3">{t.printColour}</p>
          <FabricSwatches value={dye.printHex} onChange={(printHex) => onDye({ printHex })} label={t.printColour} />
        </div>
      )}
    </div>
  );
}
