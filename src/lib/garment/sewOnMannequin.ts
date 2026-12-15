import type { PieceFabrics } from "@/types/pieceFabric";
import { DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { clothFormOf } from "@/lib/mannequin/clothFormOf";
import type { WornCloth } from "@/types/drape";
import type { MannequinRequest } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { layOutGarment } from "./layOutGarment";
import { sewingSteps } from "./sewingSteps";

/** Sees the loose points while they are sewn. */
export type SewingWatcher = (positions: Float64Array, elapsed: number) => void;

/** A garment cut out, laid round the mannequin and sewn there, the mannequin's arms held out. `loose` is where its points end up. */
export function sewOnMannequin(spec: GarmentSpec, wearer: MannequinRequest, watch?: SewingWatcher, construction?: "ruffle", worn?: WornCloth, pieceFabrics?: PieceFabrics) {
  const laid = layOutGarment(spec, { ...clothFormOf(wearer), worn }, DRAPE_PARTICLE_DISTANCE, construction, pieceFabrics);
  const steps = sewingSteps(laid);
  let step = steps.next();
  for (; !step.done; step = steps.next()) watch?.(step.value.positions, step.value.elapsed);
  return { ...laid, loose: step.value };
}
