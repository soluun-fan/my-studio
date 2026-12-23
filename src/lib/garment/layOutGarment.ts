import { draftPattern } from "@/lib/pattern/draftPattern";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { DressingForm } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { placeParts } from "@/lib/parts/placeParts";
import { arrangePieces } from "./arrangePieces";
import { cutGarment } from "./cutGarment";
import { designGarment } from "./designGarment";
import { faceOutward } from "./faceOutward";
import { pieceFinenessOf } from "./pieceFinenessOf";
import { spreadArm } from "./spreadArm";
import { wornArmSkin } from "./wornArmSkin";

/**
 * The garment cut out about `spacing` (m) fine and laid round the mannequin, whose arms are held out (`spread`). `arranged` is where its loose
 * points start. `wornSkin`: with an outfit's sleeves worn underneath (`WornCloth.onArm`, D-83), that cloth with the arms elsewhere.
 */
export function layOutGarment(spec: GarmentSpec, form: DressingForm, spacing: number, construction?: "ruffle") {
  const spread = form.mannequin.arms.map((arm) => spreadArm(arm, garmentKind(spec) === "deel"));
  // A walking body is dressed standing: its legs stride out once the garment is sewn (`prepareFall`).
  const held = { ...form.mannequin, surface: form.standing ?? form.mannequin.surface, arms: spread };
  const pattern = draftPattern(spec);
  const design = designGarment(spec, pattern, held, construction);
  const fineness = pieceFinenessOf(spec);
  const cut = cutGarment(design, spacing, fineness);
  const arranged = placeParts(design, cut, arrangePieces(design, cut, held), spread);
  faceOutward(cut, arranged, design.pieces);
  const wornSkin = form.worn?.onArm ? wornArmSkin(form.worn.positions, form.worn.onArm, form.mannequin.arms) : undefined;
  return { ...form, spread, pattern, design, cut, arranged, fineness, wornSkin };
}
