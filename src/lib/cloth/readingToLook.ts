import { DEEL_DRAPE_FABRICS } from "@/lib/deel/deelDrapeFabrics";
import type { TeePhotoReading } from "@/types/ai";
import { brocadeFigureHex } from "@/lib/prints/brocadeFigureHex";
import type { FabricPrint, PhotoColours, PhotoLook } from "@/types/fabric";
import { clothTuning } from "./clothTuning";
import { fabricFromCloth } from "./fabricFromCloth";
import { isToneOnTone } from "./isToneOnTone";

/** Prints of figures in a second colour (D-78): seen only by their sheen, or in a shade of the ground's own hue, they are brocade. */
const FIGURED = new Set<FabricPrint>(["meander", "floral", "paisley", "roundel", "cloud"]);

/**
 * Plain or printed: the AI's answer when it is sure, else the pixels' (`isPrinted`). A print the AI did not name is "meander",
 * its any-other-pattern choice. Brocade is woven in the ground's own colour, which the pixels cannot see: the AI's word stands, and
 * an all-over figure the AI saw (geometric, floral, paisley, roundels, clouds) but the pixels found no second colour for, or only a shade of the ground's own hue (`isToneOnTone`), is brocade too (owner,
 * 2026-12-23: a pink торго deel with woven flowers was drawn with white meander stripes).
 */
function printOf({ value, confidence }: TeePhotoReading["print"], { isPrinted, ground, figure }: PhotoColours): FabricPrint {
  if (value === "brocade" || (FIGURED.has(value) && (!isPrinted || isToneOnTone(ground, figure)))) return "brocade";
  if (confidence === "high" || isPrinted === (value !== "plain")) return value;
  return isPrinted ? "meander" : "plain";
}

/**
 * The fabric and print a photo reading names, in the colours measured in the photo: plain cloth takes its overall colour, a print
 * its ground and figure, and a second colour on part of the garment (a contrast neckband or sleeves) comes along as `accent`.
 * Without colours (the photo could not be measured) the studio shows the fabric's own colour. The fabric comes from the cloth's
 * read properties (`fabricFromCloth`), with its weight and hang nudged where the photo showed them clearly (`clothTuning`);
 * a deel's from the cloths a deel drapes in, or its mannequin would stay bare.
 */
export function readingToLook(reading: TeePhotoReading, colours: PhotoColours | null): PhotoLook {
  const fabric = fabricFromCloth(reading, reading.garment === "deel" ? DEEL_DRAPE_FABRICS : undefined), tuning = clothTuning(fabric, reading), { print } = reading;
  const cloth = tuning ? { fabric, tuning } : { fabric };
  if (!colours) return { ...cloth, print: print.value, fabricHex: null, printHex: null };
  const shown = printOf(print, colours), isPlain = shown === "plain";
  if (shown === "brocade") return { ...cloth, print: shown, fabricHex: colours.plain, printHex: brocadeFigureHex(colours.plain) };
  const look: PhotoLook = { ...cloth, print: shown, fabricHex: isPlain ? colours.plain : colours.ground, printHex: isPlain ? null : colours.figure };
  return colours.accent && isPlain ? { ...look, accent: colours.accent } : look;
}
