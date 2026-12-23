import { KIND_CLOTH } from "@/lib/cloth/kindCloth";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { photoChoice } from "./photoChoice";

/**
 * The photo's garment opened as a хантааз in one click (D-98), in the хантааз's own cloth (D-99) and the colour already chosen:
 * the brocade, plain.
 */
export function openAsVest({ setSpec, setMaterial, changeDye }: Parameters<typeof photoChoice>[0]) {
  const cloth = KIND_CLOTH.vest;
  setSpec((spec) => applyGarmentKind(spec, "vest"));
  if (!cloth) return;
  setMaterial(cloth.fabric);
  changeDye({ print: cloth.dye.print });
}
