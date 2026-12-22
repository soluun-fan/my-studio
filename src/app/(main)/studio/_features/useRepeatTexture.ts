"use client";

import { useEffect, useState } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

/** Pixels per side a print's repeat is drawn at: a 16–20 cm repeat at 5–6 px per mm, sharp at the viewer's distance. */
const SIDE_PX = 1024;

/**
 * A print's repeat (a vector tile or a tile cut from a photo, D-79) as a texture that repeats both ways, with smaller copies for
 * the distance. Its transform is set by whoever draws it (`matrixAutoUpdate` off). Null until the picture is read, or if it cannot be.
 */
export function useRepeatTexture(src: string | null): CanvasTexture | null {
  const [made, setMade] = useState<{ src: string; texture: CanvasTexture } | null>(null);
  useEffect(() => {
    if (!src) return;
    let isLive = true, texture: CanvasTexture | null = null;
    const picture = new Image();
    picture.onload = () => {
      if (!isLive) return;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = SIDE_PX;
      canvas.getContext("2d")?.drawImage(picture, 0, 0, SIDE_PX, SIDE_PX);
      texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.matrixAutoUpdate = false;
      setMade({ src, texture });
    };
    picture.src = src;
    return () => {
      isLive = false;
      texture?.dispose();
    };
  }, [src]);
  return made && made.src === src ? made.texture : null;
}
