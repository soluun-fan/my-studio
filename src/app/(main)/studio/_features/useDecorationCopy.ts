"use client";

import { type Dispatch, type SetStateAction, useState } from "react";
import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { decorationCutout } from "@/lib/photo/decorationCutout";
import { decorationSpot } from "@/lib/photo/decorationSpot";
import { decorationGraphic } from "@/lib/prints/decorationGraphic";
import { withPhotoDecorations } from "@/lib/prints/withPhotoDecorations";
import type { GarmentSpec } from "@/types/pattern";
import type { DecorationBox, DecorationFrame, PhotoDecoration } from "@/types/photoDecoration";

/** Why the last box was not placed (no piece there, the design full, or nothing to cut out), or null. */
type CopyRefusal = "none" | null;

/** The photo as a picture to cut from; null when it does not load. */
async function loadPhoto(src: string): Promise<HTMLImageElement | null> {
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  } catch {
    return null;
  }
}

/**
 * Copying a decoration from the photo by hand (D-82): while on, a box dragged on the photo is cut out (`decorationCutout`), found on
 * the body (`decorationSpot`, from the joints the reading kept) and placed on the garment there as a graphic, one change of the
 * design; it is then moved, sized or removed on the 2D sheet like any graphic.
 */
export function useDecorationCopy(photo: string, body: DecorationFrame | null, spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const [isOn, setIsOn] = useState(false), [refusal, setRefusal] = useState<CopyRefusal>(null);
  const names = useDictionary().photo.reference.decorations;
  const place = async (box: DecorationBox) => {
    const image = body && (await loadPhoto(photo)), spot = body && decorationSpot(body, box);
    const width = image?.naturalWidth ?? 0, height = image?.naturalHeight ?? 0;
    const cut = image && spot && decorationCutout(image, { x: box.left * width, y: box.top * height, width: (box.right - box.left) * width, height: (box.bottom - box.top) * height });
    const decoration: PhotoDecoration | null = spot && cut ? { kind: "other", spot, ...cut } : null;
    const isFull = (spec.graphics?.length ?? 0) >= GRAPHIC.most;
    if (!decoration || isFull || !decorationGraphic(draftPattern(spec), decoration, "")) {
      setRefusal("none");
      return;
    }
    setRefusal(null);
    setIsOn(false);
    setSpec((current) => withPhotoDecorations(current, draftPattern(current), [decoration], (kind) => names[kind]));
  };
  return { isOn, refusal, canCopy: Boolean(body), toggle: () => { setIsOn(!isOn); setRefusal(null); }, place };
}
