import type { DeelStyle } from "@/types/deelPattern";
import type { PhotoLook } from "@/types/fabric";
import { deelStyleParams } from "./deelStyleParams";

/**
 * Studio link that opens the deel from a photo: its fabric and colours (`readLookParams`), its design when the deel reader saw
 * one (`deelStyleParams`), the photo beside it when it waits in this tab's storage, and the measurements asked first (`measure=1`).
 */
export function studioDeelHref(look: PhotoLook, hasPhoto: boolean, style: DeelStyle | null = null): string {
  const params = new URLSearchParams({ garment: "deel", measure: "1", fabric: look.fabric, print: look.print, ...(style ? deelStyleParams(style) : {}) });
  if (look.fabricHex) params.set("hex", look.fabricHex);
  if (look.printHex) params.set("printHex", look.printHex);
  if (hasPhoto) params.set("photo", "1");
  return `/studio?${params.toString()}`;
}
