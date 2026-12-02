import { Check } from "lucide-react";
import { FABRIC_COLORS } from "@/lib/constants";

type FabricSwatchesProps = { value: string; onChange: (hex: string) => void; hint: string };

export default function FabricSwatches({ value, onChange, hint }: FabricSwatchesProps) {
  return (
    <div>
      <div className="flex flex-wrap gap-2.5">
        {FABRIC_COLORS.map((color) => {
          const isActive = color.hex === value;
          return (
            <button
              key={color.hex}
              type="button"
              onClick={() => onChange(color.hex)}
              aria-label={color.name}
              aria-pressed={isActive}
              title={color.name}
              style={{ backgroundColor: color.hex }}
              className={`flex size-9 items-center justify-center rounded-full border transition ${
                isActive ? "border-accent ring-2 ring-accent ring-offset-2 ring-offset-surface" : "border-line-strong"
              }`}
            >
              {isActive && <Check className="size-4 text-black/60" />}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[13px] text-ink-3">{hint}</p>
    </div>
  );
}
