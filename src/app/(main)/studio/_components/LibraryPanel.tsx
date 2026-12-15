"use client";

import { useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye, FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { libraryEntries, type LibraryTab } from "../_features/libraryEntries";
import type { LibraryItem } from "../_features/libraryItemSchema";
import type { ProjectFile } from "../_features/projectFileSchema";
import LibraryCard from "./LibraryCard";

const TABS: LibraryTab[] = ["garments", "avatars", "poses", "fabrics", "trims", "projects"];

type LibraryPanelProps = {
  spec: GarmentSpec; material: FabricId; mannequin: MannequinSettings; dye: FabricDye;
  library: { recent: ProjectFile[]; load: (item: LibraryItem) => void };
};

/** CLO's Library window: tabs of things to load, each card drawn by the engine (draped garments, avatars, poses, swatches). */
export default function LibraryPanel({ spec, material, mannequin, dye, library }: LibraryPanelProps) {
  const t = useDictionary();
  const [tab, setTab] = useState<LibraryTab>("garments");
  const entries = libraryEntries(tab, { spec, material, mannequin, colour: dye.hex, recent: library.recent }, t);
  const empty = tab === "trims" ? t.library.trimsSoon : tab === "projects" && entries.length === 0 ? t.library.noProjects : null;
  return (
    <section aria-label={t.library.label} className="flex flex-col gap-3 p-3">
      <div role="tablist" aria-label={t.library.label} className="flex flex-wrap gap-1">
        {TABS.map((id) => (
          <button key={id} type="button" role="tab" aria-selected={id === tab} disabled={id === "trims"} onClick={() => setTab(id)}
            className={`rounded-full px-2.5 py-1 text-[11.5px] transition disabled:opacity-40 ${id === tab ? "bg-surface-3 text-ink" : "text-ink-2 enabled:hover:bg-surface-2 enabled:hover:text-ink"}`}>
            {t.library.tabs[id]}
          </button>
        ))}
      </div>
      <p className="text-[11px] leading-relaxed text-ink-3">{t.library.hint}</p>
      {empty ? <p className="rounded-md border border-dashed border-line p-4 text-center text-[12px] text-ink-3">{empty}</p> : (
        <div role="tabpanel" className={`grid gap-2 ${tab === "fabrics" ? "grid-cols-4" : "grid-cols-3"}`}>
          {entries.map((entry) => <LibraryCard key={entry.id} entry={entry} dye={dye} onLoad={() => library.load(entry.item)} />)}
        </div>
      )}
    </section>
  );
}
