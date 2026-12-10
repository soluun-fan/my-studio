import { Minus, Plus } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { Colourways } from "@/types/colourways";

/** The design's colourways as swatches: pick the one to show, add a copy of it or remove it. */
export default function ColourwayPicker({ colourways }: { colourways: Colourways }) {
  const t = useDictionary().studio.customize;
  const { dyes, shown, canAdd, show, add, remove } = colourways;
  const tool = "flex size-8 items-center justify-center rounded-full border border-line text-ink-2 hover:bg-surface-2 disabled:opacity-40";
  return (
    <div>
      <div role="radiogroup" aria-label={t.colourways} className="flex flex-wrap items-center gap-2">
        {dyes.map((dye, k) => (
          <button key={k} type="button" role="radio" aria-checked={k === shown} onClick={() => show(k)}
            aria-label={t.colourwayName.replace("{n}", String(k + 1))} title={t.colourwayName.replace("{n}", String(k + 1))}
            className={`relative size-8 rounded-full border ${k === shown ? "border-transparent ring-2 ring-select ring-offset-2 ring-offset-surface" : "border-line"}`}
            style={{ background: dye.hex }}>
            {dye.print !== "plain" && <span className="absolute right-0 bottom-0 size-3 rounded-full border border-surface" style={{ background: dye.printHex }} />}
          </button>
        ))}
        <button type="button" onClick={add} disabled={!canAdd} aria-label={t.addColourway} title={t.addColourway} className={tool}>
          <Plus className="size-4" aria-hidden />
        </button>
        {dyes.length > 1 && (
          <button type="button" onClick={remove} aria-label={t.removeColourway} title={t.removeColourway} className={tool}>
            <Minus className="size-4" aria-hidden />
          </button>
        )}
      </div>
      <p className="mt-2 text-[13px] text-ink-3">{t.colourwayHint}</p>
    </div>
  );
}
