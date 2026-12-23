import type { GARMENT_TYPES } from "@/lib/ai/garmentTypes";
import type { UndraftedDetail } from "./ai";
import type { GarmentKind } from "./pattern";

/** A garment as a photo reader names it in everyday words (D-93). */
export type GarmentType = (typeof GARMENT_TYPES)[number];

/**
 * How a garment type is made from the garments Uran drafts (D-93): the drafted `kind`, the details its name says it has (as if the
 * reader had seen them: a hoodie's hood), the style choices its name settles, a part sewn on (a poncho's cape collar), trousers in
 * the same cloth worn under it (a jumpsuit's legs) and the blazer's tailored cut. Everything else is read from the photo as usual.
 */
export type GarmentTypeMake = {
  kind: GarmentKind;
  details?: readonly UndraftedDetail[];
  sleeve?: "short" | "three_quarter" | "long";
  bodyLength?: "cropped" | "longline";
  lengthClass?: "short" | "medium" | "long";
  legShape?: "tapered";
  fit?: "slim";
  collar?: "polo" | "shirt";
  part?: "cape_collar";
  hasLegsUnder?: true;
  jacketCut?: "blazer";
  /** Made without a collar whatever was read: the casual jacket's shirt collar does not drape clean yet (D-93 probe). */
  isCollarless?: true;
  /** Details its draft makes though its garment alone does not (a blazer's lapels): never listed as left out. */
  drafts?: readonly UndraftedDetail[];
};
