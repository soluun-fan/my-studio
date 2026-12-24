import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { PhotoLook } from "@/types/fabric";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";

type GarmentDesign = { kind: GarmentKind; spec: GarmentSpec; look: PhotoLook };

const of = (kind: GarmentKind, style: Partial<GarmentSpec["style"]> = {}): GarmentSpec => {
  const spec = applyGarmentKind(DEFAULT_SPEC, kind);
  return { ...spec, style: { ...spec.style, ...style } };
};
const cloth = (fabric: PhotoLook["fabric"], fabricHex: string, printHex: string | null = null): PhotoLook => ({ fabric, print: printHex ? "brocade" : "plain", fabricHex, printHex });

/**
 * The ready-made designs that are not tees. The card's link opens exactly this garment in this cloth, and its picture
 * (`public/models/cutout/<kind>.webp`) was rendered from it in the 3D studio on 2026-12-24. The jacket has no cuffs and is not a
 * blazer on purpose: cuffed sleeves drape open and the blazer does not drape yet.
 */
export const garmentDesigns: GarmentDesign[] = [
  { kind: "jacket", spec: { ...of("jacket", { collar: "shirt", closure: "zip" }), measurements: { ...of("jacket").measurements, sleeve: 60 } }, look: cloth("denim", "#b58a55") },
  { kind: "dress", spec: { ...of("dress", { neckline: "scoop", skirt: "flared" }), measurements: { ...of("dress").measurements, length: 105 } }, look: cloth("poplin", "#d8a72e") },
  { kind: "vest", spec: of("vest", { fit: "slim" }), look: cloth("brocade", "#17555a", "#c9a45a") },
  { kind: "pants", spec: of("pants"), look: cloth("wool", "#4a4e57") },
];
