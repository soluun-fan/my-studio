"use client";

import { useEffect, useState } from "react";
import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";
import { GRAPHIC } from "@/lib/graphics/graphicSettings";

/**
 * A graphic's picture as a texture (F4), drawn into a canvas with a clear edge so the cloth beyond it shows no picture. Its
 * transform is set by whoever draws it (`matrixAutoUpdate` off). Null until the picture is read, or if it cannot be.
 */
export function useGraphicTexture(src: string): { texture: CanvasTexture; size: [number, number] } | null {
  const [made, setMade] = useState<{ src: string; texture: CanvasTexture; size: [number, number] } | null>(null);
  useEffect(() => {
    let isLive = true, texture: CanvasTexture | null = null;
    const picture = new Image();
    picture.onload = () => {
      if (!isLive) return;
      const most = Math.max(picture.naturalWidth || 512, picture.naturalHeight || 512), fit = Math.min(1, GRAPHIC.longestPx / most);
      const width = Math.max(1, Math.round((picture.naturalWidth || 512) * fit)), height = Math.max(1, Math.round((picture.naturalHeight || 512) * fit));
      const canvas = document.createElement("canvas");
      canvas.width = width + GRAPHIC.padPx * 2;
      canvas.height = height + GRAPHIC.padPx * 2;
      canvas.getContext("2d")?.drawImage(picture, GRAPHIC.padPx, GRAPHIC.padPx, width, height);
      texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.matrixAutoUpdate = false;
      // No mipmaps: smaller copies would blur the clear edge into the picture, and the cloth round it would take its colour.
      texture.generateMipmaps = false;
      texture.minFilter = LinearFilter;
      setMade({ src, texture, size: [canvas.width, canvas.height] });
    };
    picture.src = src;
    return () => {
      isLive = false;
      texture?.dispose();
    };
  }, [src]);
  return made && made.src === src ? made : null;
}
