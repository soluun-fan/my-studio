import type { TeePhotoReading } from "@/types/ai";
import type { FabricPrint, PhotoColours, PhotoLook } from "@/types/fabric";

/**
 * Plain or printed: the AI's answer when it is sure, else the pixels' (`isPrinted`). A print the AI did not name is "meander",
 * its any-other-pattern choice.
 */
function printOf({ value, confidence }: TeePhotoReading["print"], isPrinted: boolean): FabricPrint {
  if (confidence === "high" || isPrinted === (value !== "plain")) return value;
  return isPrinted ? "meander" : "plain";
}

/**
 * The fabric and print a photo reading names, in the colours measured in the photo: plain cloth takes its overall colour, a print
 * its ground and figure, and a second colour on part of the garment (a contrast neckband or sleeves) comes along as `accent`.
 * Without colours (the photo could not be measured) the studio shows the fabric's own colour.
 */
export function readingToLook({ fabric, print }: TeePhotoReading, colours: PhotoColours | null): PhotoLook {
  if (!colours) return { fabric: fabric.value, print: print.value, fabricHex: null, printHex: null };
  const shown = printOf(print, colours.isPrinted), isPlain = shown === "plain";
  const look: PhotoLook = { fabric: fabric.value, print: shown, fabricHex: isPlain ? colours.plain : colours.ground, printHex: isPlain ? null : colours.figure };
  return colours.accent && isPlain ? { ...look, accent: colours.accent } : look;
}
