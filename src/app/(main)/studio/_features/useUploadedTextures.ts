"use client";

import { useEffect, useMemo, useState } from "react";
import type { Texture } from "three";
import type { FabricTextures, FabricUpload } from "@/types/fabric";
import { reliefOfPixels } from "./reliefOfPixels";
import { repeatedTexture } from "./repeatedTexture";
import { uploadTexture } from "./uploadTexture";

type Drawn = { image: string; hasRelief: boolean; color: Texture; relief: Texture | null };

/** The picture's pixels, read through a canvas. */
async function pixelsOf(image: string): Promise<ImageData> {
  const bitmap = await createImageBitmap(await (await fetch(image)).blob());
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

/**
 * A fabric's maps with its uploaded picture (plan F2) as the colour and, when asked, its light and dark as the relief; the weave's
 * roughness stays. The picture is read again only when it or its relief changes; a new repeat width only copies the maps. Without an
 * upload, or until the picture is read, the fabric's own maps.
 */
export function useUploadedTextures(textures: FabricTextures | null, upload: FabricUpload | undefined): FabricTextures | null {
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const image = upload?.image, hasRelief = upload?.hasRelief ?? false, widthMm = upload?.widthMm ?? 0;
  useEffect(() => {
    if (!image) return;
    let isCurrent = true;
    void pixelsOf(image).then((pixels) => {
      const color = uploadTexture(pixels, true);
      const relief = hasRelief ? uploadTexture(new ImageData(reliefOfPixels(pixels.data), pixels.width, pixels.height), false) : null;
      if (isCurrent) setDrawn({ image, hasRelief, color, relief });
      else { color.dispose(); relief?.dispose(); }
    }).catch(() => { if (isCurrent) setDrawn(null); });
    return () => { isCurrent = false; };
  }, [image, hasRelief]);
  useEffect(() => () => { drawn?.color.dispose(); drawn?.relief?.dispose(); }, [drawn]);
  const isShown = Boolean(drawn && drawn.image === image && drawn.hasRelief === hasRelief);
  const repeated = useMemo(() => (isShown && drawn ? { color: repeatedTexture(drawn.color, widthMm), relief: drawn.relief && repeatedTexture(drawn.relief, widthMm) } : null), [isShown, drawn, widthMm]);
  useEffect(() => () => { repeated?.color.dispose(); repeated?.relief?.dispose(); }, [repeated]);
  // One object while nothing changes: the material copies its maps whenever it is handed new ones.
  return useMemo(() => (textures && repeated ? { ...textures, color: repeated.color, height: repeated.relief ?? textures.height } : textures), [textures, repeated]);
}
