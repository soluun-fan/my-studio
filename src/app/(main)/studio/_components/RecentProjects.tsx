"use client";

import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FabricDye } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { libraryEntries } from "../_features/libraryEntries";
import type { LibraryItem } from "../_features/libraryItemSchema";
import type { ProjectFile } from "../_features/projectFileSchema";
import LibraryCard from "./LibraryCard";

type RecentProjectsProps = { spec: GarmentSpec; mannequin: MannequinSettings; dye: FabricDye; library: { recent: ProjectFile[]; load: (item: LibraryItem) => void } };

/** Projects saved or opened lately (Pro's Library ▸ Projects), as picture cards under the project file's buttons; nothing when there are none. */
export default function RecentProjects({ spec, mannequin, dye, library }: RecentProjectsProps) {
  const t = useDictionary();
  const entries = libraryEntries("projects", { spec, mannequin, colour: dye.hex, recent: library.recent }, t);
  if (entries.length === 0) return null;
  return (
    <div className="grid grid-cols-3 gap-2">
      {entries.map((entry) => <LibraryCard key={entry.id} entry={entry} onLoad={() => library.load(entry.item)} />)}
    </div>
  );
}
