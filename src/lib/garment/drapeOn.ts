import { DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { tunedFabric } from "@/lib/cloth/tunedFabric";
import { clothStrainStress } from "@/lib/drape/clothStrainStress";
import { clothTightness } from "@/lib/drape/clothTightness";
import { contactPressure } from "@/lib/drape/contactPressure";
import { grainStretch } from "@/lib/drape/grainStretch";
import type { DrapedPart, DrapeRequest, WornCloth } from "@/types/drape";
import type { MannequinRequest } from "@/types/mannequin";
import { armParticles } from "./armParticles";
import { drapedParts } from "./drapedParts";
import { settleGarment } from "./settleGarment";
import { qualitySpacing } from "./qualitySpacing";
import { refineDrape } from "./refineDrape";
import { seamThreadPairs } from "./seamThreadPairs";
import { sewnGarmentOf } from "./sewnGarmentOf";

/** Sent to 0.01 mm: far finer than the eye, and a third of the size of full numbers. */
const STEPS_PER_METRE = 1e5;
const rounded = (values: number[]) => values.map((value) => Math.round(value * STEPS_PER_METRE) / STEPS_PER_METRE);
/** The garment draped on its wearer over `worn` (cloth already on it): sewn, let fall on the coarse cloth, then cut finer and settled. `onArm`: its sleeves' particles (D-83). */
export function drapeOn(request: DrapeRequest, wearer: MannequinRequest, worn?: WornCloth, beat?: () => void) {
  const { design, positions: coarse } = settleGarment(request, beat, worn, wearer);
  const sewn = sewnGarmentOf(request.spec, wearer, request.construction, worn);
  // Cut as fine as the simulation quality asks (D1); normal as always.
  const distance = qualitySpacing(request.quality, sewn.cut.looseCount, DRAPE_PARTICLE_DISTANCE);
  const { cut, state, form } = refineDrape(sewn, coarse, wearer, { main: tunedFabric(request.fabric, request.tuning), pieces: request.pieceFabrics, contacts: request.pieceContacts, trims: request.trims }, distance, undefined, beat);
  const pressure = contactPressure(state, form), { across, limit } = grainStretch(state), { strain, stress } = clothStrainStress(state);
  const parts: DrapedPart[] = drapedParts(design, cut, state.positions, clothTightness(state)).map((part, k) => ({
    ...part,
    position: rounded(part.position),
    flat: rounded(part.flat),
    uv: rounded(part.uv),
    tightness: part.tightness.map((value) => Math.round(value * 100) / 100),
    fit: {
      stretch: Array.from(cut.panels[k].particleOf, (v) => Math.round(across[v] * 1000) / 1000),
      limit: Array.from(cut.panels[k].particleOf, (v) => Math.round(limit[v] * 100) / 100),
      pressure: Array.from(cut.panels[k].particleOf, (v) => Math.round(pressure[v])),
      strain: Array.from(cut.panels[k].particleOf, (v) => Math.round(strain[v] * 1000) / 1000),
      stress: Array.from(cut.panels[k].particleOf, (v) => Math.round(stress[v] * 10) / 10),
    },
    trim: { ...part.trim, lines: rounded(part.trim.lines) },
    stitches: part.stitches.map(rounded),
    patternLines: part.patternLines.map((line) => ({ ...line, points: rounded(line.points) })),
  }));
  return { parts, state, threads: seamThreadPairs(sewn.design, cut), onArm: armParticles(design, cut, state.contact.own) };
}
