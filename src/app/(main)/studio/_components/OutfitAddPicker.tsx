"use client";

import { useState } from "react";
import { GARMENT_KINDS, STYLE_PRESETS } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { LIBRARY_DRAG_TYPE } from "../_features/libraryDragType";
import { libraryItemSchema, type LibraryItem } from "../_features/libraryItemSchema";

type OutfitAddPickerProps = { isFull: boolean; onAdd: (item: LibraryItem) => void };

/**
 * Puts a Library garment on as another layer (D-65): picked from the Library's garments and models, or a Library card dropped
 * here (caught here, so it is added to the outfit instead of replacing the garment edited).
 */
export default function OutfitAddPicker({ isFull, onAdd }: OutfitAddPickerProps) {
  const t = useDictionary(), o = t.outfit;
  const [isOver, setIsOver] = useState(false);
  const carriesItem = (event: React.DragEvent) => event.dataTransfer.types.includes(LIBRARY_DRAG_TYPE);
  const pick = (value: string) => {
    const [type, id] = value.split(":");
    const parsed = libraryItemSchema.safeParse(type === "garment" ? { type, garment: id } : { type, slug: id });
    if (parsed.success) onAdd(parsed.data);
  };
  if (isFull) return <p className="mt-2 px-2 text-[11px] text-ink-3">{o.full}</p>;
  return (
    <div className={`mt-2 rounded-md border border-dashed p-2 ${isOver ? "border-accent bg-accent/10" : "border-line"}`}
      onDragOver={(event) => { if (!carriesItem(event)) return; event.preventDefault(); event.stopPropagation(); event.dataTransfer.dropEffect = "copy"; setIsOver(true); }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        setIsOver(false);
        if (!carriesItem(event)) return;
        event.preventDefault();
        event.stopPropagation();
        try {
          const parsed = libraryItemSchema.safeParse(JSON.parse(event.dataTransfer.getData(LIBRARY_DRAG_TYPE)));
          if (parsed.success) onAdd(parsed.data);
        } catch { /* not a Library card after all: nothing to add */ }
      }}>
      <select aria-label={o.add} value="" onChange={(event) => pick(event.target.value)}
        className="w-full rounded border border-line bg-surface-2 px-1 py-1 text-[12px]">
        <option value="" disabled>{o.addPick}</option>
        {GARMENT_KINDS.map((kind) => <option key={kind} value={`garment:${kind}`}>{t.studio.customize.kinds[kind]}</option>)}
        {STYLE_PRESETS.map((preset) => <option key={preset.slug} value={`preset:${preset.slug}`}>{t.studio.presets[preset.slug].label}</option>)}
      </select>
      <p className="mt-1 text-[10.5px] text-ink-3">{o.dropHint}</p>
    </div>
  );
}
