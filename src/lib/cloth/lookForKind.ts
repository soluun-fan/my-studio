import type { PhotoLook } from "@/types/fabric";
import type { GarmentKind } from "@/types/pattern";
import { KIND_CLOTH } from "./kindCloth";

/**
 * A photo's look for the garment it opens as: a kind with its own cloth (the хантааз, D-76) wears it, plain, in the colour the
 * photo showed (laid over the brocade's pictures as a tint); any other keeps what was read.
 */
export function lookForKind(kind: GarmentKind, look: PhotoLook): PhotoLook {
  const cloth = KIND_CLOTH[kind];
  if (!cloth) return look;
  return { fabric: cloth.fabric, fabricHex: look.fabricHex ?? cloth.dye.hex, print: cloth.dye.print, printHex: null };
}
