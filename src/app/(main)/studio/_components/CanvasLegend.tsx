import { useState } from "react";
import { Info, Ruler } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

type CanvasLegendProps = { showDimensions: boolean; onToggleDimensions: () => void };

const pillBase = "flex h-8 items-center gap-2 rounded-md border px-3.5 text-[12.5px] font-semibold backdrop-blur transition";
const pill = `${pillBase} border-line bg-surface/90 text-ink hover:bg-surface-2`;
const pillActive = `${pillBase} border-accent bg-accent text-accent-ink`;

export default function CanvasLegend({ showDimensions, onToggleDimensions }: CanvasLegendProps) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useDictionary().studio.canvas;
  const items = [
    { label: t.cutLine, line: "border-t-2 border-ink" },
    { label: t.seamLine, line: "border-t-2 border-dashed border-[color:var(--seam)]" },
    { label: t.grainline, line: "border-t-2 border-[color:var(--grain)]" },
    { label: t.dimension, line: "border-t-2 border-[color:var(--dim)]" },
  ];

  return (
    <div className="absolute bottom-3 left-3 z-10 flex items-end gap-2">
      <div className="relative">
        {isOpen && (
          <ul className="absolute bottom-12 left-0 w-64 space-y-2.5 rounded-md border border-line bg-surface p-4 text-[12.5px] text-ink-2 shadow-lg">
            {items.map((item) => (
              <li key={item.label} className="flex items-center gap-3">
                <span className={`w-8 shrink-0 ${item.line}`} />
                {item.label}
              </li>
            ))}
            <li className="pt-1 text-ink">{t.notches}</li>
          </ul>
        )}
        <button type="button" className={pill} onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen}>
          <Info className="size-4" />
          {t.legend}
        </button>
      </div>
      <button type="button" onClick={onToggleDimensions} aria-pressed={showDimensions} className={showDimensions ? pillActive : pill}>
        <Ruler className="size-4" />
        {t.dimensions}
      </button>
    </div>
  );
}
