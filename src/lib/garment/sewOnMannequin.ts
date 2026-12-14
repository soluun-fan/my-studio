import { DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { stepDrape } from "@/lib/drape/stepDrape";
import { clothFormOf } from "@/lib/mannequin/clothFormOf";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { BodyPart } from "@/types/garment";
import type { MannequinRequest } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { armLimbs } from "./armLimbs";
import { arrangePieces } from "./arrangePieces";
import { cutGarment } from "./cutGarment";
import { designGarment } from "./designGarment";
import { faceOutward } from "./faceOutward";
import { sewGarment } from "./sewGarment";
import { spreadArm } from "./spreadArm";

/** As at a sewing table: the body of the garment is closed first, then the sleeves are set into it. Each step takes so many simulated seconds. */
const SEWING_STEPS: { adds: BodyPart[]; uses: BodyPart[]; seconds: number; isArmless: boolean }[] = [
  { adds: ["trunk", "ring"], uses: ["trunk", "ring"], seconds: 0.6, isArmless: true },
  { adds: ["armLeft", "armRight"], uses: ["trunk", "ring", "armLeft", "armRight"], seconds: 0.4, isArmless: false },
];
/** How long (simulated s) closed threads hold the pieces before they become seams. */
const HELD_SECONDS = 0.1;
/** Drawing pieces together needs less care than draping them: steps twice as long. */
const SEWING_SUBSTEP = 1 / 360;

/** Sees the loose points while they are sewn. */
export type SewingWatcher = (positions: Float64Array, elapsed: number) => void;

/**
 * A garment cut out, laid round the mannequin and drawn together by threads along its seams, the mannequin's arms held out.
 * `loose` is where its points end up. Always sewn in plain jersey: the cloth it is meant in only matters once it hangs.
 */
export function sewOnMannequin(spec: GarmentSpec, wearer: MannequinRequest, watch?: SewingWatcher, construction?: "ruffle") {
  const { mannequin, field, trunk } = clothFormOf(wearer);
  const spread = mannequin.arms.map(spreadArm);
  const design = designGarment(spec, draftPattern(spec), { ...mannequin, arms: spread }, construction);
  const cut = cutGarment(design, DRAPE_PARTICLE_DISTANCE);
  const arranged = arrangePieces(design, cut, { ...mannequin, arms: spread });
  faceOutward(cut, arranged);
  let loose = arranged, sewnFor = 0;
  const stages = design.sewing ?? SEWING_STEPS.filter(({ adds }) => design.pieces.some((piece) => adds.includes(piece.placement.round)))
    .map(({ uses, seconds }) => ({ pieces: design.pieces.filter((piece) => uses.includes(piece.placement.round)).map((piece) => piece.key), seconds }));
  for (const { pieces, seconds } of stages) {
    const isArmless = !design.pieces.some((piece) => pieces.includes(piece.key) && piece.placement.round.startsWith("arm"));
    const sewing = sewGarment(design, cut, loose, "jersey", seconds, (piece) => pieces.includes(piece.key));
    const form = { field: trunk, limbs: isArmless ? [] : armLimbs(spread, design.underarmY, "full"), holdsSleeves: true };
    while (sewing.elapsed < seconds + HELD_SECONDS) {
      watch?.(sewing.positions, sewnFor + sewing.elapsed);
      stepDrape(sewing, form, SEWING_SUBSTEP);
    }
    loose = sewing.positions;
    sewnFor += sewing.elapsed;
  }
  return { mannequin, field, trunk, spread, design, cut, arranged, loose };
}
