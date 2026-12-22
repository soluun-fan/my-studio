import { Check, Pipette } from "lucide-react";
import { FABRIC_COLORS } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";

type FabricSwatchesProps = { value: string; onChange: (hex: string) => void; label: string };

/** The usual cloth colours as round swatches, and one more that opens the colour chooser for any other (D-72). */
export default function FabricSwatches({ value, onChange, label }: FabricSwatchesProps) {
  const t = useDictionary().prints;
  const isOwn = !FABRIC_COLORS.some((color) => color.hex === value);
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {FABRIC_COLORS.map((color) => {
        const isActive = color.hex === value;
        return (
          <button key={color.hex} type="button" role="radio" aria-checked={isActive} onClick={() => onChange(color.hex)} aria-label={t.colours[color.id]} title={t.colours[color.id]}
            style={{ backgroundColor: color.hex }}
            className={`flex size-7 items-center justify-center rounded-full border transition ${isActive ? "border-accent ring-2 ring-accent ring-offset-2 ring-offset-surface" : "border-line-strong"}`}>
            {isActive && <Check className="size-3.5 text-black/60" aria-hidden />}
          </button>
        );
      })}
      <label title={t.ownColour} style={isOwn ? { backgroundColor: value } : undefined}
        className={`relative flex size-7 cursor-pointer items-center justify-center rounded-full border transition focus-within:ring-2 focus-within:ring-accent ${isOwn ? "border-accent ring-2 ring-accent ring-offset-2 ring-offset-surface" : "border-dashed border-line-strong bg-surface-2 text-ink-2 hover:text-ink"}`}>
        {!isOwn && <Pipette className="size-3.5" aria-hidden />}
        <input type="color" value={value} onChange={(event) => onChange(event.target.value)} aria-label={t.ownColour} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
    </div>
  );
}
