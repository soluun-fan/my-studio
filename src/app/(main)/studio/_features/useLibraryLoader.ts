"use client";

import { STYLE_PRESETS } from "@/lib/constants";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { Dictionary } from "@/types/i18n";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import type { LibraryItem } from "./libraryItemSchema";
import type { ProjectFile } from "./projectFileSchema";

type LibraryTargets = {
  setKind: (kind: GarmentKind) => void; applyPreset: (spec: GarmentSpec, prompt: string) => void; presets: Dictionary["studio"]["presets"];
  changeMannequin: (change: Partial<MannequinSettings>) => void; setMaterial: (fabric: FabricId) => void;
  recent: ProjectFile[]; openRecent: (project: ProjectFile) => void;
};

/**
 * Loads a Library item into the studio, as double-clicking or dropping it in CLO does: a garment or model replaces the design, an
 * avatar or pose changes the mannequin, a fabric becomes the garment's, a project opens. Each is one undoable step.
 */
export function useLibraryLoader(targets: LibraryTargets) {
  const load = (item: LibraryItem) => {
    if (item.type === "garment") return targets.setKind(item.garment);
    if (item.type === "preset") {
      const preset = STYLE_PRESETS.find((candidate) => candidate.slug === item.slug);
      if (preset) targets.applyPreset(preset.spec, targets.presets[preset.slug].prompt);
      return;
    }
    if (item.type === "avatar") return targets.changeMannequin({ kind: item.body, gender: item.gender });
    if (item.type === "pose") return targets.changeMannequin({ pose: item.pose });
    if (item.type === "fabric") return targets.setMaterial(item.fabric);
    const project = targets.recent.find((candidate) => candidate.name === item.name);
    if (project) targets.openRecent(project);
  };
  return { load, recent: targets.recent };
}
