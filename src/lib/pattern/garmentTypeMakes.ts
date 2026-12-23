import type { GarmentType, GarmentTypeMake } from "@/types/garmentType";

/**
 * Each garment type a photo can show, made as the nearest garment Uran drafts (D-93), so every photo of clothing opens in 3D.
 * Only what the drafts already offer is used (tee collars, hood, sleeve lengths, D-58; the casual jacket and the blazer, D-60/D-68;
 * trousers' legs, D-56; a cape collar part, D-59; trousers under a top, coverage audit item 1). A detail named here that its garment
 * does not draft (a vest's missing sleeves, a coat's length past the jacket's) is listed on the photo card as left out, never dropped.
 * "other_clothing" keeps the reader's own garment; "not_clothing" opens nothing.
 */
export const GARMENT_TYPE_MAKES: Record<Exclude<GarmentType, "other_clothing" | "not_clothing">, GarmentTypeMake> = {
  tshirt: { kind: "tee" },
  long_sleeve_tee: { kind: "tee", sleeve: "long" },
  polo: { kind: "tee", collar: "polo" },
  // No sleeveless tee is drafted (D-80): it opens with short sleeves, "sleeveless" listed as left out.
  tank_top: { kind: "tee", details: ["sleeveless"], sleeve: "short" },
  crop_top: { kind: "tee", bodyLength: "cropped" },
  tunic: { kind: "tee", bodyLength: "longline" },
  blouse: { kind: "tee" },
  // A shirt buttons down its whole front: the casual jacket's buttoned front (D-60), in the cloth read. Without its collar: the jacket's
  // shirt collar tangles at the neck in shirting (29 crossings in poplin; D-93), so it is named on the card as not made.
  shirt: { kind: "jacket", details: ["buttons"], isCollarless: true },
  hoodie: { kind: "tee", details: ["hood"] },
  zip_hoodie: { kind: "jacket", details: ["hood", "zip"] },
  sweatshirt: { kind: "tee", sleeve: "long" },
  sweater: { kind: "tee", sleeve: "long" },
  cardigan: { kind: "jacket", details: ["buttons"] },
  // No sleeveless jacket is drafted: it opens with sleeves, "sleeveless" listed as left out.
  vest: { kind: "jacket", details: ["sleeveless", "buttons"] },
  jacket: { kind: "jacket" },
  // The blazer is drafted with its lapels (ALDM ch.7 ref. 8 gents collar and rever, D-68): not left out.
  blazer: { kind: "jacket", jacketCut: "blazer", details: ["buttons"], drafts: ["lapels"] },
  coat: { kind: "jacket", lengthClass: "long", details: ["coat_length"] },
  trench_coat: { kind: "jacket", lengthClass: "long", details: ["coat_length", "buttons", "belt"], isCollarless: true },
  // A cape or poncho's whole width is not drafted: the deepest cape collar a tee takes (`ADDED_PART_LIMITS.on.neckline`).
  poncho: { kind: "tee", part: "cape_collar" },
  cape: { kind: "tee", part: "cape_collar" },
  dress: { kind: "dress" },
  // Top and trousers in one: a tee with trousers of the same cloth under it (two garments, not sewn together at the waist).
  jumpsuit: { kind: "tee", hasLegsUnder: true },
  // The bib and straps are not drafted: the trousers alone.
  overalls: { kind: "pants" },
  skirt: { kind: "skirt" },
  trousers: { kind: "pants" },
  jeans: { kind: "pants" },
  shorts: { kind: "pants", lengthClass: "short" },
  leggings: { kind: "pants", legShape: "tapered", fit: "slim" },
  deel: { kind: "deel" },
  // A wrapped robe with long sleeves: the deel's wrapped front and sleeves cut in one with the body (deel.md).
  kimono: { kind: "deel" },
  robe: { kind: "deel" },
};
