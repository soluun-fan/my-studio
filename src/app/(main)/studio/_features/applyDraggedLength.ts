import type { Dispatch, SetStateAction } from "react";
import type { GarmentSpec } from "@/types/pattern";
import type { PhotoGuides } from "@/types/photo";
import { measureDraggedLength } from "./measureDraggedLength";
import type { GuideDrop } from "./usePhotoGuideDrag";

/**
 * Asks the server for the length a drag on the photo means and puts it on the studio's garment, keeping every other edit made
 * meanwhile. A failed request leaves the garment as it was: the review still shows the old length to drag again.
 */
export async function applyDraggedLength(spec: GarmentSpec, guides: PhotoGuides, drop: GuideDrop, setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  try {
    const { measurements } = await measureDraggedLength({ spec, ladder: guides.ladder, drop });
    if (!measurements) return;
    const changed = "hemY" in drop ? { length: measurements.length } : { sleeve: measurements.sleeve };
    setSpec((current) => ({ ...current, measurements: { ...current.measurements, ...changed } }));
  } catch {
    // The drag is a help; the Size step's sliders still set the lengths.
  }
}
