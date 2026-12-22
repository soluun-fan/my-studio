import type { FabricDye } from "@/types/fabric";
import type { KheeId } from "@/types/prints";
import { borderStripSvg } from "./borderStripSvg";
import { motifSvg } from "./motifSvg";
import { printTileSvg } from "./printTileSvg";
import { svgDataUrl } from "./svgDataUrl";

const made = new Map<string, string>();
const MOST = 64;

/**
 * A print's picture as a data URL, made once and kept (the 2D sheet and the 3D cloth ask for the same few again and again): a
 * repeat of the cloth's print (with its ground, or clear for the 3D cloth's figured prints), a border strip's repeat, or one motif alone (D-72).
 */
export function printPictureUrl(picture: { tile: FabricDye } | { overlay: FabricDye } | { strip: KheeId; hex: string } | { motif: KheeId; hex: string }): string {
  const key = JSON.stringify(picture);
  const known = made.get(key);
  if (known) return known;
  const svg = "tile" in picture ? printTileSvg(picture.tile) : "overlay" in picture ? printTileSvg(picture.overlay, false) : "strip" in picture ? borderStripSvg(picture.strip, picture.hex) : motifSvg(picture.motif, picture.hex);
  const url = svgDataUrl(svg);
  if (made.size >= MOST) made.delete(made.keys().next().value ?? "");
  made.set(key, url);
  return url;
}
