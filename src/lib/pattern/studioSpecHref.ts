import type { PhotoLook } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import type { UndraftedDetail } from "@/types/ai";
import type { PhotoMeasures } from "@/types/photo";
import { garmentKind } from "./garmentKind";
import { sashPatternOf } from "./sashPatternOf";
import { hasSleeveLength } from "./hasSleeveLength";

/**
 * Studio link that opens with this garment's kind, style and length (read back by the studio's `readSpecParams`), and with a
 * photo's fabric, its weight and hang if the photo nudged them, and colours when given (`readLookParams`).
 * `hasPhoto`: the photo waits in this tab's storage, to be shown beside it. `details`: what the photo showed that Uran does not draft.
 * `measures`: where the photo showed the hem and the sleeve ends on the body, which the studio turns into the length and
 * sleeve on the wearer's figure.
 */
export function studioSpecHref(
  spec: GarmentSpec, look?: PhotoLook, hasPhoto = false, details: readonly UndraftedDetail[] = [], measures: Pick<PhotoMeasures, "hem" | "sleeveAt" | "top"> | null = null,
): string {
  const garment = garmentKind(spec), isTop = garment === "tee" || garment === "jacket";
  const params = new URLSearchParams({ garment });
  params.set("fit", spec.style.fit);
  params.set("neckline", spec.style.neckline);
  // A sleeve length only for a garment whose draft takes one (D-105): never on a хантааз, a skirt, trousers or a dress.
  if (hasSleeveLength(garment)) params.set("sleeve", String(spec.measurements.sleeve));
  params.set("length", String(spec.measurements.length));
  if (spec.style.skirt) params.set("skirt", spec.style.skirt);
  if (spec.style.hasSash) params.set("sash", spec.style.sashWidth ?? "1");
  if (spec.style.hasSash && spec.style.sashFit) params.set("sashFit", spec.style.sashFit);
  if (spec.style.deelCuff) params.set("deelCuff", spec.style.deelCuff);
  if (garment === "deel" && spec.style.deelButtons) params.set("knots", spec.style.deelButtons);
  // A belt's and an edging's colours (D-72 piece colours), as a photo showed them.
  const { sash, deelCollarEdging, deelSleeveFacing, deelCuff } = spec.prints?.pieces ?? {};
  if (spec.style.hasSash && sash?.hex) params.set("beltHex", sash.hex);
  if (garment === "deel" && deelCollarEdging?.hex) params.set("trimHex", deelCollarEdging.hex);
  const cuffHex = deelSleeveFacing?.hex ?? deelCuff?.hex;
  if (garment === "deel" && cuffHex) params.set("cuffHex", cuffHex);
  if (garment === "deel" && deelCollarEdging?.hex && spec.style.deelTrimWidth) params.set("trimWidth", spec.style.deelTrimWidth);
  // The sash's own surface (its piece's print) and what is worn at the waist (D-77).
  const sashPattern = sashPatternOf(spec);
  if (spec.style.hasSash && spec.style.beltKind) params.set("belt", spec.style.beltKind);
  if (spec.style.hasSash && spec.style.beltTie) params.set("tie", spec.style.beltTie);
  if (spec.style.hasSash && sashPattern !== "plain") params.set("beltPrint", sashPattern);
  if (spec.style.hasSash && sashPattern !== "plain" && sash?.printHex && sashPattern !== "brocade") params.set("beltAccent", sash.printHex);
  if (garment === "dress" && spec.style.dressSleeve && spec.style.dressSleeve !== "none") params.set("dressSleeve", spec.style.dressSleeve);
  if (garment === "tee" && spec.style.sleeveStyle && spec.style.sleeveStyle !== "setIn") params.set("sleeveStyle", spec.style.sleeveStyle);
  if (spec.style.collar) params.set("collar", spec.style.collar);
  if ((spec.style.collar || garment === "jacket") && spec.style.closure) params.set("closure", spec.style.closure);
  if (garment === "tee" && spec.style.hem && spec.style.hem !== "straight") params.set("hem", spec.style.hem);
  if (garment === "tee" && spec.style.hasSideSlits) params.set("slits", "1");
  if (garment === "jacket" && spec.style.jacketCut === "blazer") params.set("cut", "blazer");
  if (isTop && spec.style.hasPocket) params.set("pocket", "1");
  if (isTop && spec.style.hasCuffs) params.set("cuffs", "1");
  if (garment === "pants" && spec.style.legShape && spec.style.legShape !== "straight") params.set("leg", spec.style.legShape);
  if (spec.addedParts?.length) params.set("parts", JSON.stringify(spec.addedParts));
  // An ornament placed on it (D-79): a roundel, a hem border or sleeve bands, as the print plan holds them.
  const { motif, border, sleeveBands } = spec.prints ?? {};
  if (motif || border || sleeveBands) params.set("ornaments", JSON.stringify({ motif, border, sleeveBands }));
  if (look) {
    params.set("fabric", look.fabric);
    params.set("print", look.print);
    if (look.fabricHex) params.set("hex", look.fabricHex);
    if (look.printHex) params.set("printHex", look.printHex);
    if (look.accent) {
      params.set("accent", look.accent.hex);
      params.set("accentAt", look.accent.at);
    }
    if (look.tuning?.gsm) params.set("gsm", String(look.tuning.gsm));
    if (look.tuning?.bendingLengthCm) params.set("bend", String(look.tuning.bendingLengthCm));
  }
  if (hasPhoto) params.set("photo", "1");
  if (details.length) params.set("details", details.join(","));
  const hem = measures?.hem;
  if (hem) {
    params.set("hemRung", hem.isFloor ? "floor" : hem.rung);
    params.set("hemShare", hem.share.toFixed(3));
  }
  if (measures?.top && !measures.top.isFloor) {
    params.set("topRung", measures.top.rung);
    params.set("topShare", measures.top.share.toFixed(3));
  }
  // Where the sleeves end on the arm: a sleeve length, or a dress's sleeve style (D-81); a garment with no sleeves has neither.
  const isSleevedDress = garment === "dress" && spec.style.dressSleeve !== undefined && spec.style.dressSleeve !== "none";
  if (typeof measures?.sleeveAt === "number" && (hasSleeveLength(garment) || isSleevedDress)) params.set("sleeveAt", measures.sleeveAt.toFixed(3));
  return `/studio?${params.toString()}`;
}
