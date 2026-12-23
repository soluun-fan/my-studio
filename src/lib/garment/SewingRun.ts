import type { LiveStageAt } from "@/types/live";
import type { sewingSteps } from "./sewingSteps";

type Steps = ReturnType<typeof sewingSteps>;

/** Most substeps one call to `next` may run while skipping to the next assembly step, so the page keeps getting frames. */
const MOST_SKIPPED = 240;

/**
 * The live cloth's sewing (`sewingSteps`), one substep at a time, remembering which assembly step it is in. `skip` hurries on to the
 * next step: the cloth is sewn just as it would be (no step is left out), only without waiting for the page to show it.
 */
export class SewingRun {
  stage: LiveStageAt | undefined;
  private skipFrom: number | null = null;

  constructor(private readonly steps: Steps) {}

  next(): IteratorResult<{ positions: Float64Array }, Float64Array> {
    let step = this.steps.next();
    for (let k = 0; !step.done && this.skipFrom !== null && step.value.stage === this.skipFrom && k < MOST_SKIPPED; k++) step = this.steps.next();
    if (step.done) { this.stage = undefined; return step; }
    if (this.skipFrom !== null && step.value.stage !== this.skipFrom) this.skipFrom = null;
    this.stage = { index: step.value.stage, share: step.value.share };
    return step;
  }

  skip(): void { if (this.stage) this.skipFrom = this.stage.index; }
}
