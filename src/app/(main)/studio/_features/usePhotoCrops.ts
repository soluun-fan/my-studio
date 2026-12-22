"use client";

import { type Dispatch, type SetStateAction, useEffect, useRef } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { photoDecorationsSchema } from "@/lib/photo/photoDecorationsSchema";
import { STUDIO_CROPS_KEY } from "@/lib/photo/studioCropsKey";
import { printPlanSchema } from "@/lib/prints/printPlanSchema";
import { withPhotoDecorations } from "@/lib/prints/withPhotoDecorations";
import type { GarmentSpec } from "@/types/pattern";
import type { PhotoDecoration } from "@/types/photoDecoration";

type Prints = NonNullable<GarmentSpec["prints"]>;

/** The pictures cut from the photo as the print plan holds them, and its decorations (D-82), checked; nothing when there are none or they do not read. */
function readCrops(): { photoTile?: Prints["photoTile"]; badge?: Prints["badge"]; decorations: PhotoDecoration[] } {
  try {
    const { tile, badge, decorations } = JSON.parse(sessionStorage.getItem(STUDIO_CROPS_KEY) ?? "{}") as { tile?: unknown; badge?: unknown; decorations?: unknown };
    const parsed = printPlanSchema.safeParse({ photoTile: tile, badge }), found = photoDecorationsSchema.safeParse(decorations ?? []);
    const plan = parsed.success ? { ...(parsed.data.photoTile && { photoTile: parsed.data.photoTile }), ...(parsed.data.badge && { badge: parsed.data.badge }) } : {};
    return { ...plan, decorations: found.success ? found.data : [] };
  } catch {
    return { decorations: [] };
  }
}

/**
 * Puts what was cut from the photo (D-79: the cloth's tile, offered as the print "From the photo", and a badge placed on the chest;
 * D-82: the decorations seen, placed where they were seen) into the design once, when the studio opens on a photo (`isPhotoLink`);
 * storage is not readable while the page is drawn on the server.
 */
export function usePhotoCrops(isPhotoLink: boolean, setSpec: Dispatch<SetStateAction<GarmentSpec>>): void {
  const hasRun = useRef(false), names = useDictionary().photo.reference.decorations;
  useEffect(() => {
    if (hasRun.current || !isPhotoLink) return;
    hasRun.current = true;
    const { decorations, ...crops } = readCrops();
    if (!crops.photoTile && !crops.badge && !decorations.length) return;
    setSpec((spec) => {
      const withCrops = crops.photoTile || crops.badge ? { ...spec, prints: { ...spec.prints, ...crops } } : spec;
      return decorations.length ? withPhotoDecorations(withCrops, draftPattern(withCrops), decorations, (kind) => names[kind]) : withCrops;
    });
  }, [isPhotoLink, setSpec, names]);
}
