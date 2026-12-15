import { useId } from "react";
import { FABRIC_LOOK_RANGES } from "@/lib/cloth/fabricLookRanges";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricLook } from "@/types/fabric";

type FabricLookSectionProps = { look: FabricLook; isEdited: boolean; onChange: (key: keyof FabricLook, value: number) => void; onReset: () => void };

const KEYS = Object.keys(FABRIC_LOOK_RANGES) as (keyof FabricLook)[];

/** The fabric's look in the Property Editor: relief, sheen, roughness and texture scale. They change the picture, never the drape. */
export default function FabricLookSection({ look, isEdited, onChange, onReset }: FabricLookSectionProps) {
  const p = useDictionary().properties;
  const id = useId();
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">{p.look}</p>
        {isEdited && <button type="button" onClick={onReset} className="text-[12px] text-accent-strong hover:underline">{p.reset}</button>}
      </div>
      {KEYS.map((key) => {
        const { min, max, step } = FABRIC_LOOK_RANGES[key];
        const shown = look[key].toFixed(2).replace(/\.?0+$/, "");
        return (
          <div key={key} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-[12px]">
              <label htmlFor={`${id}-${key}`} className="text-ink-2">{p.lookNames[key]}</label>
              <output htmlFor={`${id}-${key}`} className="tabular-nums text-ink">{shown}</output>
            </div>
            <input id={`${id}-${key}`} type="range" min={min} max={max} step={step} value={look[key]}
              onChange={(event) => onChange(key, Number(event.target.value))} className="w-full accent-[var(--accent)]" />
          </div>
        );
      })}
      <p className="text-[11px] leading-relaxed text-ink-3">{p.lookHint}</p>
    </div>
  );
}
