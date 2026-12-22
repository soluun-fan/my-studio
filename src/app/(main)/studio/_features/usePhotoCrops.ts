"use client";

import { type Dispatch, type SetStateAction, useEffect, useRef } from "react";
import { STUDIO_CROPS_KEY } from "@/lib/photo/studioCropsKey";
import { printPlanSchema } from "@/lib/prints/printPlanSchema";
import type { GarmentSpec } from "@/types/pattern";

/** The pictures cut from the photo as the print plan holds them, checked; nothing when there are none or they do not read. */
function readCrops(): { photoTile?: NonNullable<GarmentSpec["prints"]>["photoTile"]; badge?: NonNullable<GarmentSpec["prints"]>["badge"] } {
  try {
    const { tile, badge } = JSON.parse(sessionStorage.getItem(STUDIO_CROPS_KEY) ?? "{}") as { tile?: unknown; badge?: unknown };
    const parsed = printPlanSchema.safeParse({ photoTile: tile, badge });
    return parsed.success ? { ...(parsed.data.photoTile && { photoTile: parsed.data.photoTile }), ...(parsed.data.badge && { badge: parsed.data.badge }) } : {};
  } catch {
    return {};
  }
}

/**
 * Puts what was cut from the photo (D-78: the cloth's tile, offered as the print "From the photo", and a badge placed on the chest)
 * into the design once, when the studio opens on a photo (`isPhotoLink`); storage is not readable while the page is drawn on the server.
 */
export function usePhotoCrops(isPhotoLink: boolean, setSpec: Dispatch<SetStateAction<GarmentSpec>>): void {
  const hasRun = useRef(false);
  useEffect(() => {
    if (hasRun.current || !isPhotoLink) return;
    hasRun.current = true;
    const crops = readCrops();
    if (crops.photoTile || crops.badge) setSpec((spec) => ({ ...spec, prints: { ...spec.prints, ...crops } }));
  }, [isPhotoLink, setSpec]);
}
