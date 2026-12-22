"use client";

import { useEffect, useState } from "react";
import { CanvasTexture, ClampToEdgeWrapping, RepeatWrapping, SRGBColorSpace } from "three";

/** Clear rows (px) above and below the strip, so the cloth beyond it shows nothing. */
const STRIP_PAD_PX = 2;
const WIDTH_PX = 256;

/**
 * A border strip's picture (one repeat, D-72) as a texture that repeats across and stops at its top and foot: drawn into a canvas
 * with clear rows above and below (`pad`, its share of the height). Its transform is set by whoever draws it. Null until the picture is read.
 */
export function useStripTexture(src: string, heightOverWidth: number): { texture: CanvasTexture; pad: number } | null {
  const [made, setMade] = useState<{ src: string; texture: CanvasTexture; pad: number } | null>(null);
  useEffect(() => {
    let isLive = true, texture: CanvasTexture | null = null;
    const picture = new Image();
    picture.onload = () => {
      if (!isLive) return;
      const height = Math.round(WIDTH_PX * heightOverWidth), canvas = document.createElement("canvas");
      canvas.width = WIDTH_PX;
      canvas.height = height + STRIP_PAD_PX * 2;
      canvas.getContext("2d")?.drawImage(picture, 0, STRIP_PAD_PX, WIDTH_PX, height);
      texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.wrapS = RepeatWrapping;
      texture.wrapT = ClampToEdgeWrapping;
      texture.matrixAutoUpdate = false;
      setMade({ src, texture, pad: STRIP_PAD_PX / canvas.height });
    };
    picture.src = src;
    return () => { isLive = false; texture?.dispose(); };
  }, [src, heightOverWidth]);
  return made && made.src === src ? made : null;
}
