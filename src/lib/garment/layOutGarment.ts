import { assignPieceFabrics } from "./assignPieceFabrics";
import type { PieceFabrics } from "@/types/pieceFabric";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { DressingForm } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { arrangePieces } from "./arrangePieces";
import { cutGarment } from "./cutGarment";
import { designGarment } from "./designGarment";
import { faceOutward } from "./faceOutward";
import { spreadArm } from "./spreadArm";

/** The garment cut out about `spacing` (m) fine and laid round the mannequin, whose arms are held out (`spread`). `arranged` is where its loose points start. */
export function layOutGarment(spec: GarmentSpec, form: DressingForm, spacing: number, construction?: "ruffle", pieceFabrics?: PieceFabrics) {
  const spread = form.mannequin.arms.map(spreadArm);
  // A walking body is dressed standing: its legs stride out once the garment is sewn (`prepareFall`).
  const held = { ...form.mannequin, surface: form.standing ?? form.mannequin.surface, arms: spread };
  const design = assignPieceFabrics(designGarment(spec, draftPattern(spec), held, construction), pieceFabrics);
  const cut = cutGarment(design, spacing);
  const arranged = arrangePieces(design, cut, held);
  faceOutward(cut, arranged);
  return { ...form, spread, design, cut, arranged };
}
