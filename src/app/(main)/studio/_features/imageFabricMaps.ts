"use client";

import { NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture, TextureLoader } from "three";
import type { ImageFabric } from "@/lib/cloth/imageFabrics";

type ImageMaps = Record<"color" | "normal" | "roughness" | "anisotropy", Texture>;

const loaded = new Map<string, Promise<ImageMaps>>();

const FILES = { color: "color.jpg", normal: "normal.jpg", roughness: "roughness.jpg", anisotropy: "anisotropy.png" } as const;

/**
 * The maps of a fabric drawn from pictures (D-76), loaded once and shared: each repeats every tile of real cloth (UVs are metres),
 * the colour in sRGB and the rest as data. Rejects when a picture cannot be loaded.
 */
export function imageFabricMaps(fabric: ImageFabric): Promise<ImageMaps> {
  const known = loaded.get(fabric.folder);
  if (known) return known;
  const loader = new TextureLoader();
  const one = async (name: keyof ImageMaps) => {
    const texture = await loader.loadAsync(`${fabric.folder}/${FILES[name]}`);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(1000 / fabric.widthMm, 1000 / fabric.heightMm);
    texture.colorSpace = name === "color" ? SRGBColorSpace : NoColorSpace;
    texture.anisotropy = 8;
    return texture;
  };
  const maps = Promise.all([one("color"), one("normal"), one("roughness"), one("anisotropy")]).then(([color, normal, roughness, anisotropy]) => ({ color, normal, roughness, anisotropy }));
  loaded.set(fabric.folder, maps);
  maps.catch(() => loaded.delete(fabric.folder));
  return maps;
}
