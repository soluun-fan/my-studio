import type { PhotoPart } from "@/types/photoParts";

/**
 * How a deel's or dress's trims look in the photo (D-77): how wide a contrast edging shows, what is worn at the waist and the sash's
 * own surface. Display choices: the pattern's strips stay as drafted. Listed in `PHOTO_PARTS` after the cuff.
 */
export const TRIM_PHOTO_PARTS: PhotoPart[] = [
  { field: "trimWidth", about: "Deels and dresses with a contrast edging (\"trimColour\": \"contrast\"): how wide it shows along the collar and the front opening.", otherwise: "line", choices: [
    { value: "line", look: "a thin line or piping, under about 1 cm: thinner than a finger" },
    { value: "band", look: "a wide band of the other colour, 3 to 8 cm, along the front opening, the collar or the hem" },
    { value: "double", look: "two thin parallel lines with the garment's colour between them, or a line beside a narrow band" },
  ] },
  { field: "beltKind", about: "Dresses and deels: what is worn at the waist, when there is a belt.", otherwise: "sash", choices: [
    { value: "sash", look: "a cloth sash or belt wound round and tied, or a sewn self belt" },
    { value: "leather_buckle", look: "a leather (or leather-like) belt closed with a metal buckle" },
    { value: "cord_tassels", look: "a thin cord or rope tied at the waist, its ends hanging with tassels" },
    { value: "corset", look: "a wide stiff waist belt laced or hooked at the front, like a corset or bodice belt" },
  ] },
  { field: "sashPattern", about: "The sash or belt's own surface, when there is one.", otherwise: "plain", choices: [
    { value: "plain", look: "one colour, even with a sheen" },
    { value: "brocade", look: "a woven tone-on-tone pattern seen by its sheen, in the sash's own colour" },
    { value: "embroidered", look: "embroidery or a woven figure in a clearly different colour: cloud scrolls, medallions, flowers, an embossed ornament" },
    { value: "striped", look: "stripes of two or more colours running along its length" },
  ] },
];
