import { stepCloth } from "@/lib/cloth/stepCloth";
import { updateClothSurfaces } from "@/lib/cloth/updateClothSurfaces";
import type { TorsoProfile } from "@/types/garment3d";
import type { createGarmentCloth } from "./createGarmentCloth";

const STEP = 1 / 120;
const SETTLE_SECONDS = 5;

/** Advance imperative Three.js buffers outside React; pause while inspecting the flat pieces. */
export function advanceGarmentCloth(cloth: ReturnType<typeof createGarmentCloth>, body: TorsoProfile, delta: number, paused: boolean) {
  if (paused || cloth.elapsed >= SETTLE_SECONDS) {
    cloth.accumulator = 0;
    return;
  }
  cloth.accumulator += Math.min(Math.max(0, delta), 1 / 30);
  let stepped = false;
  while (cloth.accumulator >= STEP && cloth.elapsed < SETTLE_SECONDS) {
    stepCloth(cloth.state, body, STEP);
    cloth.accumulator -= STEP;
    cloth.elapsed += STEP;
    stepped = true;
  }
  if (stepped) {
    updateClothSurfaces(cloth.state, cloth.surfaces, body);
    cloth.revision++;
  }
}
