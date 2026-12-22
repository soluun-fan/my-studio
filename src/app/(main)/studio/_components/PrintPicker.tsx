import { useContext } from "react";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { kheeOfPrint } from "@/lib/prints/kheeOfPrint";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricPrint } from "@/types/fabric";
import { ClothLookContext } from "../_features/ClothLookContext";
import { usePrintSwatches } from "../_features/usePrintSwatches";

type PrintPickerProps = { dye: FabricDye; onPick: (print: FabricPrint) => void };

/**
 * The prints a cloth comes in, each a swatch of one repeat in the chosen colours: the woven and figured ones, then the Mongolian хээ
 * (D-72); "From the photo" only when a tile was cut from the photo (D-77), shown as that tile.
 */
export default function PrintPicker({ dye, onPick }: PrintPickerProps) {
  const t = useDictionary().prints;
  const photoTile = useContext(ClothLookContext)?.spec.prints?.photoTile;
  const printed = usePrintSwatches(dye), swatches = photoTile ? { ...printed, photo: photoTile.src } : printed;
  const group = (prints: FabricPrint[]) => (
    <div role="radiogroup" aria-label={t.print} className="grid grid-cols-4 gap-2">
      {prints.map((print) => {
        const isActive = print === dye.print;
        return (
          <button key={print} type="button" role="radio" aria-checked={isActive} onClick={() => onPick(print)} className="group text-center" data-print={print}>
            <span style={{ backgroundColor: dye.hex, backgroundImage: `url(${swatches[print]})`, backgroundSize: "100%" }}
              className={`block aspect-square w-full rounded-md border transition ${isActive ? "border-accent ring-2 ring-accent ring-offset-2 ring-offset-surface" : "border-line-strong group-hover:border-ink-3"}`} />
            <span className={`mt-1 block text-[10.5px] leading-tight ${isActive ? "font-semibold text-ink" : "text-ink-2"}`}>{t.names[print]}</span>
          </button>
        );
      })}
    </div>
  );
  return (
    <div className="space-y-2">
      {group(FABRIC_PRINTS.filter((print) => !kheeOfPrint(print) && (print !== "photo" || photoTile)))}
      <p className="text-[11px] font-semibold text-ink-3">{t.kheeGroup}</p>
      {group(FABRIC_PRINTS.filter((print) => kheeOfPrint(print)))}
    </div>
  );
}
