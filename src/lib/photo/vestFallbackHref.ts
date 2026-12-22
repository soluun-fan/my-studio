import { KIND_CLOTH } from "@/lib/cloth/kindCloth";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";

/** The studio opened on a plain хантааз (D-76): offered in one click when a photo could not be read as one. */
const cloth = KIND_CLOTH.vest;

/** In its own cloth (D-77): the silk brocade, plain. */
export const VEST_FALLBACK_HREF = studioSpecHref(applyGarmentKind(DEFAULT_SPEC, "vest"), cloth && { fabric: cloth.fabric, fabricHex: cloth.dye.hex, print: cloth.dye.print, printHex: null });
