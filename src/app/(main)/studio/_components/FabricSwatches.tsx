import { Check, Pipette } from "lucide-react";
import { FABRIC_COLORS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";

type FabricSwatchesProps = { value: string; onChange: (hex: string) => void; names: Dictionary["studio"]["customize"]["fabricColors"]; /** Label of the swatch that opens the colour chooser. */ ownColor: string };

export default function FabricSwatches({ value, onChange, names, ownColor }: FabricSwatchesProps) {
  const isOwn = !FABRIC_COLORS.some((color) => color.hex === value);
  return (
    <div className="flex flex-wrap gap-2.5">
        {FABRIC_COLORS.map((color) => {
          const isActive = color.hex === value;
          return (
            <button
              key={color.hex}
              type="button"
              onClick={() => onChange(color.hex)}
              aria-label={names[color.id]}
              aria-pressed={isActive}
              title={names[color.id]}
              style={{ backgroundColor: color.hex }}
              className={`flex size-9 items-center justify-center rounded-full border transition ${
                isActive ? "border-accent ring-2 ring-accent ring-offset-2 ring-offset-surface" : "border-line-strong"
              }`}
            >
              {isActive && <Check className="size-4 text-black/60" />}
            </button>
          );
        })}
      <label
        title={ownColor}
        style={isOwn ? { backgroundColor: value } : undefined}
        className={`relative flex size-9 cursor-pointer items-center justify-center rounded-full border transition focus-within:ring-2 focus-within:ring-accent ${
          isOwn ? "border-accent ring-2 ring-accent ring-offset-2 ring-offset-surface" : "border-dashed border-line-strong bg-surface-2 text-ink-2 hover:text-ink"
        }`}
      >
        {!isOwn && <Pipette className="size-4" />}
        <input type="color" value={value} onChange={(event) => onChange(event.target.value)} aria-label={ownColor} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
    </div>
  );
}
