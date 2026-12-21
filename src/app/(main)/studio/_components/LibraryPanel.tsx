"use client";

import { useState, type ReactNode } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { libraryEntries, type LibraryTab } from "../_features/libraryEntries";
import type { LibraryItem } from "../_features/libraryItemSchema";
import type { ProjectFile } from "../_features/projectFileSchema";
import LibraryCard from "./LibraryCard";

const TABS: LibraryTab[] = ["garments", "avatars", "projects"];

type LibraryPanelProps = {
  spec: GarmentSpec; mannequin: MannequinSettings; dye: FabricDye;
  library: { recent: ProjectFile[]; load: (item: LibraryItem) => void };
  /** New, open, save and the exports (File, owner 2026-12-18), shown on the Projects tab. */
  projectActions: ReactNode;
};

/** CLO's Library window: tabs of things to load, each card drawn by the engine (draped garments, avatars, projects). */
export default function LibraryPanel({ spec, mannequin, dye, library, projectActions }: LibraryPanelProps) {
  const t = useDictionary();
  const [tab, setTab] = useState<LibraryTab>("garments");
  const entries = libraryEntries(tab, { spec, mannequin, colour: dye.hex, recent: library.recent }, t);
  const empty = tab === "projects" && entries.length === 0 ? t.library.noProjects : null;
  return (
    <section aria-label={t.library.label} className="flex flex-col gap-3 p-3">
      <div role="tablist" aria-label={t.library.label} className="flex flex-wrap gap-1">
        {TABS.map((id) => (
          <button key={id} type="button" role="tab" aria-selected={id === tab} onClick={() => setTab(id)}
            className={`rounded-full px-2.5 py-1 text-[11.5px] transition ${id === tab ? "bg-surface-3 text-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"}`}>
            {t.library.tabs[id]}
          </button>
        ))}
      </div>
      {tab === "projects" && projectActions}
      <p className="text-[11px] leading-relaxed text-ink-3">{t.library.hint}</p>
      {empty ? <p className="rounded-md border border-dashed border-line p-4 text-center text-[12px] text-ink-3">{empty}</p> : (
        <div role="tabpanel" className="grid grid-cols-3 gap-2">
          {entries.map((entry) => <LibraryCard key={entry.id} entry={entry} onLoad={() => library.load(entry.item)} />)}
        </div>
      )}
    </section>
  );
}
