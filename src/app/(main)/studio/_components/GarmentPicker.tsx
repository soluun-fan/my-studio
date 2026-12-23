"use client";

import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { libraryEntries } from "../_features/libraryEntries";
import type { LibraryItem } from "../_features/libraryItemSchema";
import type { ProjectFile } from "../_features/projectFileSchema";
import LibraryCard from "./LibraryCard";

type GarmentPickerProps = {
  spec: GarmentSpec; mannequin: MannequinSettings; dye: FabricDye;
  library: { recent: ProjectFile[]; load: (item: LibraryItem) => void };
  onDone: () => void;
};

/** «Хувцас солих» on the Style step (D-102): the garments as picture cards in the step's own panel, then Done. */
export default function GarmentPicker({ spec, mannequin, dye, library, onDone }: GarmentPickerProps) {
  const t = useDictionary(), s = t.steps;
  const entries = libraryEntries("garments", { spec, mannequin, colour: dye.hex, recent: library.recent }, t);
  return (
    <section aria-label={s.pickGarment} className="space-y-3 p-4">
      <h3 className="text-[13px] font-semibold text-ink">{s.pickGarment}</h3>
      <div className="grid grid-cols-3 gap-2">
        {entries.map((entry) => <LibraryCard key={entry.id} entry={entry} onLoad={() => { library.load(entry.item); onDone(); }} />)}
      </div>
      <button type="button" onClick={onDone} className="flex h-10 w-full items-center justify-center rounded-md border border-line-strong text-[13px] font-medium text-ink transition hover:bg-surface-2">
        {s.done}
      </button>
    </section>
  );
}
