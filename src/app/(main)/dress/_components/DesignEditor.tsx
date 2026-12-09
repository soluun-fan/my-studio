"use client";

import type { DressDesign } from "@/types/dressPattern";
import type { Dictionary } from "@/types/i18n";
import GarmentFlat from "@/components/garment/GarmentFlat";

type Props = { design: DressDesign; text: Dictionary; onChange: (d: DressDesign) => void };

export default function DesignEditor({ design, text, onChange }: Props) {
  const w = text.workbench, t = text.dress.design;
  const keys = (design.garment === "skirt" ? ["skirt", "length", "fabric"] : ["fit", "sleeve", "skirt", "length", "closure", "fabric"]) as (keyof typeof t.options)[];
  return (
    <div className="space-y-5 p-4">
      <div className="stage relative flex h-52 items-center justify-center rounded-lg border border-line p-4">
        <GarmentFlat design={design} label={w.preview} />
        <span className="absolute right-2 bottom-2 text-xs text-ink-3">{w.draft}</span>
      </div>
      <label className="block space-y-2 text-sm font-medium">{w.category}
        <select value={design.garment} onChange={(e) => onChange({ ...design, garment: e.target.value as DressDesign["garment"], ...(e.target.value === "skirt" ? { skirt: design.skirt === "straight" ? "half_circle" : design.skirt, sleeve: "sleeveless", closure: "center_back_zip" } : {}) })} className="mt-2 w-full rounded-md border border-line bg-surface-2 p-2 text-sm">
          <option value="dress">{w.dress}</option><option value="skirt">{w.skirt}</option>
        </select>
      </label>
      {keys.map((key) => <fieldset key={key}>
        <legend className="mb-2 text-sm font-medium">{t[key]}</legend>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(t.options[key]).filter(([value]) => !(design.garment === "skirt" && key === "skirt" && value === "straight")).map(([value, label]) => (
            <button type="button" key={value} aria-pressed={design[key] === value} onClick={() => onChange({ ...design, [key]: value })} className="rounded-md border border-line px-2.5 py-1.5 text-sm text-ink-2 transition hover:bg-surface-2 aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-strong">{label}</button>
          ))}
        </div>
      </fieldset>)}
    </div>
  );
}
