import { stepDrape } from "@/lib/drape/stepDrape";
import { placeParts } from "@/lib/parts/placeParts";
import type { BodyPart } from "@/types/garment";
import { armLimbs } from "./armLimbs";
import type { layOutGarment } from "./layOutGarment";
import { sewGarment } from "./sewGarment";

/** As at a sewing table: the body of the garment is closed first, then the sleeves are set into it. Each step takes so many simulated seconds. */
const SEWING_STEPS: { adds: BodyPart[]; uses: BodyPart[]; seconds: number }[] = [
  { adds: ["trunk", "ring"], uses: ["trunk", "ring"], seconds: 0.6 },
  { adds: ["armLeft", "armRight"], uses: ["trunk", "ring", "armLeft", "armRight"], seconds: 0.4 },
];
/** How long (simulated s) the cloth under a belt takes to be gathered in. */
const GATHERING_SECONDS = 1;
/** How long (simulated s) closed threads hold the pieces before they become seams. */
const HELD_SECONDS = 0.1;
/** Drawing pieces together needs less care than draping them: steps twice as long. */
const SEWING_SUBSTEP = 1 / 360;

/**
 * Draws the laid-out garment together by threads along its seams, one substep at a time, and returns where its loose points
 * end up. Yields the points and the time (simulated s) before each substep. Always sewn in plain jersey: the cloth it is meant in only matters once it hangs.
 */
export function* sewingSteps({ design, cut, arranged, spread, trunk, worn: posed, wornSkin, mannequin: { floorY } }: ReturnType<typeof layOutGarment>): Generator<{ positions: Float64Array; elapsed: number }, Float64Array> {
  let loose = arranged, sewnFor = 0;
  // Sleeves worn underneath are round the arms held out while this garment is sewn (D-83).
  const worn = posed && wornSkin ? { ...posed, positions: wornSkin(spread) } : posed;
  // Generated parts wait: they are laid out from the finished seams they hang from (`placeParts`), once the rest is sewn.
  const own = design.pieces.filter((piece) => !piece.part);
  const stages = design.sewing ?? SEWING_STEPS.filter(({ adds }) => own.some((piece) => adds.includes(piece.placement.round)))
    .map(({ uses, seconds }) => ({ pieces: own.filter((piece) => uses.includes(piece.placement.round) && !piece.placement.isOver && !piece.placement.hangsFrom).map((piece) => piece.key), seconds }));
  // Where a belt goes round it the closed garment is gathered in, as hands even out the gathers; the belt itself is wrapped round it as it falls (`wrapBelt`).
  const isGathered = !design.sewing && design.drawnIn !== undefined;
  if (isGathered) stages.push({ pieces: own.filter(({ placement }) => !placement.isOver && !placement.hangsFrom).map(({ key }) => key), seconds: GATHERING_SECONDS });
  for (const [step, { pieces, seconds }] of stages.entries()) {
    const isArmless = !design.pieces.some((piece) => pieces.includes(piece.key) && piece.placement.round.startsWith("arm"));
    const sewing = sewGarment(design, cut, loose, "jersey", seconds, (piece) => pieces.includes(piece.key), worn, isGathered && step === stages.length - 1);
    const form = { field: trunk, limbs: isArmless ? [] : armLimbs(spread, design.underarmY, "full", design.coversHands), holdsSleeves: true, floorY };
    while (sewing.elapsed < seconds + HELD_SECONDS) {
      yield { positions: sewing.positions, elapsed: sewnFor + sewing.elapsed };
      stepDrape(sewing, form, SEWING_SUBSTEP);
    }
    loose = sewing.positions;
    sewnFor += sewing.elapsed;
  }
  return placeParts(design, cut, loose, spread);
}
