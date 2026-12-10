import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricPrint } from "@/types/fabric";
import { usePrintSwatches } from "../_features/usePrintSwatches";

type PrintPickerProps = { dye: FabricDye; onPick: (print: FabricPrint) => void };

/** The patterns a cloth comes in, each shown as a swatch of it in the chosen colours. */
export default function PrintPicker({ dye, onPick }: PrintPickerProps) {
  const names = useDictionary().studio.customize.prints;
  const swatches = usePrintSwatches(dye);
  return (
    <div className="grid grid-cols-4 gap-2">
      {FABRIC_PRINTS.map((print) => {
        const isActive = print === dye.print;
        return (
          <button key={print} type="button" onClick={() => onPick(print)} aria-pressed={isActive} className="group text-center">
            <span
              style={{ backgroundColor: dye.hex, backgroundImage: swatches ? `url(${swatches[print]})` : undefined }}
              className={`block aspect-square w-full rounded-md border bg-cover transition ${isActive ? "border-accent ring-2 ring-accent ring-offset-2 ring-offset-surface" : "border-line-strong group-hover:border-ink-3"}`}
            />
            <span className={`mt-1 block text-[11px] leading-tight ${isActive ? "font-semibold text-ink" : "text-ink-2"}`}>{names[print]}</span>
          </button>
        );
      })}
    </div>
  );
}
