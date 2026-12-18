"use client";

import { STYLE_PRESETS } from "@/lib/constants";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import type { LibraryItem } from "./libraryItemSchema";
import type { ProjectFile } from "./projectFileSchema";

type LibraryTargets = {
  setKind: (kind: GarmentKind) => void; applyPreset: (spec: GarmentSpec) => void;
  changeMannequin: (change: Partial<MannequinSettings>) => void;
  recent: ProjectFile[]; openRecent: (project: ProjectFile) => void;
};

/**
 * Loads a Library item into the studio, as double-clicking or dropping it in CLO does: a garment or model replaces the design, an
 * avatar changes the mannequin, a project opens. Each is one undoable step.
 */
export function useLibraryLoader(targets: LibraryTargets) {
  const load = (item: LibraryItem) => {
    if (item.type === "garment") return targets.setKind(item.garment);
    if (item.type === "preset") {
      const preset = STYLE_PRESETS.find((candidate) => candidate.slug === item.slug);
      if (preset) targets.applyPreset(preset.spec);
      return;
    }
    if (item.type === "avatar") return targets.changeMannequin({ kind: item.body, gender: item.gender });
    const project = targets.recent.find((candidate) => candidate.name === item.name);
    if (project) targets.openRecent(project);
  };
  return { load, recent: targets.recent };
}
