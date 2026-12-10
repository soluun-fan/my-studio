import type { TeePhotoReading } from "@/types/ai";
import type { PhotoColours, PhotoLook } from "@/types/fabric";

/**
 * The fabric and print a photo reading names, in the colours measured in the photo: plain cloth takes its overall colour, a print
 * its ground and figure. Without colours (the photo could not be measured) the studio shows the fabric's own colour.
 */
export function readingToLook({ fabric, print }: TeePhotoReading, colours: PhotoColours | null): PhotoLook {
  const isPlain = print.value === "plain";
  if (!colours) return { fabric: fabric.value, print: print.value, fabricHex: null, printHex: null };
  return { fabric: fabric.value, print: print.value, fabricHex: isPlain ? colours.plain : colours.ground, printHex: isPlain ? null : colours.figure };
}
