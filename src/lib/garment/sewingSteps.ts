import { stepDrape } from "@/lib/drape/stepDrape";
import { placeParts } from "@/lib/parts/placeParts";
import type { BodyPart, SewingStage } from "@/types/garment";
import { armLimbs } from "./armLimbs";
import type { layOutGarment } from "./layOutGarment";
import { seamOfThreads } from "./seamOfThreads";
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
 * end up. Yields the points, the time (simulated s) before each substep, and which step it is in and how far along (0 … 1). Always sewn
 * in plain jersey: the cloth it is meant in only matters once it hangs. A garment with its own steps (`design.sewing`) may sew seam by
 * seam; a step that draws no new seam only shows its lines, the cloth left where it is, so it changes nothing of the garment.
 */
export function* sewingSteps({ design, cut, arranged, spread, trunk, worn: posed, wornSkin, mannequin: { floorY } }: ReturnType<typeof layOutGarment>): Generator<{ positions: Float64Array; elapsed: number; stage: number; share: number }, Float64Array> {
  let loose = arranged, sewnFor = 0;
  // Sleeves worn underneath are round the arms held out while this garment is sewn (D-83).
  const worn = posed && wornSkin ? { ...posed, positions: wornSkin(spread) } : posed;
  // Generated parts wait: they are laid out from the finished seams they hang from (`placeParts`), once the rest is sewn.
  const own = design.pieces.filter((piece) => !piece.part);
  const stages: SewingStage[] = design.sewing ?? SEWING_STEPS.filter(({ adds }) => own.some((piece) => adds.includes(piece.placement.round)))
    .map(({ uses, seconds }) => ({ pieces: own.filter((piece) => uses.includes(piece.placement.round) && !piece.placement.isOver && !piece.placement.hangsFrom).map((piece) => piece.key), seconds }));
  // Where a belt goes round it the closed garment is gathered in, as hands even out the gathers; the belt itself is wrapped round it as it falls (`wrapBelt`).
  const isGathered = !design.sewing && design.drawnIn !== undefined;
  if (isGathered) stages.push({ pieces: own.filter(({ placement }) => !placement.isOver && !placement.hangsFrom).map(({ key }) => key), seconds: GATHERING_SECONDS });
  const seamOf = stages.some(({ seams }) => seams) ? seamOfThreads(design, cut) : null, sewn = new Set<number>();
  for (const [step, { pieces, seconds, seams }] of stages.entries()) {
    const isNew = !seams || seams.some((seam) => !sewn.has(seam));
    seams?.forEach((seam) => sewn.add(seam));
    if (!isNew) {
      for (let at = 0; at < seconds; at += SEWING_SUBSTEP) yield { positions: loose, elapsed: sewnFor + at, stage: step, share: at / seconds };
      sewnFor += seconds;
      continue;
    }
    // Darts (after the seams in the thread list) are sewn with their piece.
    const isThreadSewn = (thread: number) => !seamOf || seamOf[thread] >= design.seams.length || sewn.has(seamOf[thread]);
    const isArmless = !design.pieces.some((piece) => pieces.includes(piece.key) && piece.placement.round.startsWith("arm"));
    const sewing = sewGarment(design, cut, loose, "jersey", seconds, (piece) => pieces.includes(piece.key), worn, isGathered && step === stages.length - 1, isThreadSewn);
    // Sewn seam by seam, pieces still waiting for their seams are held where they are, not dropped, so they weigh nothing meanwhile.
    if (seamOf) sewing.weight = 0;
    const form = { field: trunk, limbs: isArmless ? [] : armLimbs(spread, design.underarmY, "full", design.coversHands), holdsSleeves: true, floorY };
    while (sewing.elapsed < seconds + HELD_SECONDS) {
      yield { positions: sewing.positions, elapsed: sewnFor + sewing.elapsed, stage: step, share: Math.min(1, sewing.elapsed / seconds) };
      stepDrape(sewing, form, SEWING_SUBSTEP);
    }
    loose = sewing.positions;
    sewnFor += sewing.elapsed;
  }
  return placeParts(design, cut, loose, spread);
}
