import type { PhotoPart } from "@/types/photoParts";

/** What the cloth's pattern is read for (D-72, D-77): the print repeated over the whole cloth, and one ornament placed on it; part of `PHOTO_PARTS`. */
export const PRINT_PHOTO_PARTS: PhotoPart[] = [
  { field: "print", about: "Only a pattern repeated over the whole cloth counts. A logo, graphic, badge or embroidered panel in one place, a border or trim along the edges, and the weave's own plain texture (tweed, bouclé, an even sheen) are all \"plain\" here (placedMotif names them). Figures (flowers, clouds, medallions) woven in the cloth's own colour and seen only where the sheen changes are \"brocade\", never a printed pattern.", choices: [
    { value: "plain", look: "one colour" },
    { value: "stripes", look: "bold stripes" },
    { value: "pinstripe", look: "fine stripes" },
    { value: "gingham", look: "small even checks" },
    { value: "tartan", look: "plaid" },
    { value: "dots", look: "dots" },
    { value: "brocade", look: "tone-on-tone: a pattern woven into the cloth in the same or nearly the same colour as the ground, seen by its sheen rather than by a second colour: brocade, jacquard, damask, Mongolian торго with woven flowers, clouds, ölzii knots or round medallions. Very common on festive deels" },
    { value: "floral", look: "flowers, roses or leaves repeated all over in a clearly different colour from the ground (printed florals, a leaf or rose print)" },
    { value: "paisley", look: "teardrop (boteh) shapes with curled tips repeated all over in a second colour" },
    { value: "roundel", look: "round medallions spaced over the cloth in a second colour: dragon roundels, round хээ medallions, large circles with a figure inside" },
    { value: "cloud", look: "cloud scrolls (curling cloud shapes, үүлэн хээ) repeated all over in a second colour" },
    { value: "photo", look: "a busy all-over pattern none of the above fits: camouflage, tie-dye, animal skin, a scenic or photographic print, a dense mix of different figures" },
    { value: "meander", look: "any other geometric all-over pattern in a clearly different second colour: key or meander lines, хээ lattices, zigzags, diamonds, triangles; never a figure in the ground's own colour" },
  ] },
  { field: "placedMotif", about: "One ornament placed on the garment, not repeated over the cloth; the most visible one. \"none\" when there is none.", otherwise: "none", choices: [
    { value: "none", look: "nothing placed: plain or all-over cloth only" },
    { value: "chest_roundel", look: "one round medallion or embroidered roundel on the chest or front" },
    { value: "back_roundel", look: "one round medallion on the back (the photo shows the back)" },
    { value: "hem_border", look: "a band of ornament (хээ, key pattern, embroidery) along the hem" },
    { value: "sleeve_bands", look: "bands of ornament or embroidery round the sleeves or upper arms" },
    { value: "badge", look: "a logo, badge, patch, printed graphic or a square embroidered panel in one place on the chest" },
  ] },
];
