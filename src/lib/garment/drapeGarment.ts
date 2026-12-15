import { tunedFabric } from "@/lib/cloth/tunedFabric";
import { clothStrainStress } from "@/lib/drape/clothStrainStress";
import { clothTightness } from "@/lib/drape/clothTightness";
import { contactPressure } from "@/lib/drape/contactPressure";
import { grainStretch } from "@/lib/drape/grainStretch";
import type { DrapedGarment, DrapedPart, DrapeRequest, WornCloth } from "@/types/drape";
import type { MannequinRequest } from "@/types/mannequin";
import { drapedParts } from "./drapedParts";
import { settleGarment } from "./settleGarment";
import { refineDrape } from "./refineDrape";
import { sewnGarmentOf } from "./sewnGarmentOf";
import { requestWearer } from "./requestWearer";
import { wearerOf } from "./wearerOf";

/** Sent to 0.01 mm: far finer than the eye, and a third of the size of full numbers. */
const STEPS_PER_METRE = 1e5;
const rounded = (values: number[]) => values.map((value) => Math.round(value * STEPS_PER_METRE) / STEPS_PER_METRE);
/** Garments worn underneath, kept while another is tried over them in one fabric after another. */
const UNDER_REMEMBERED = 2;
const remembered = new Map<string, { parts: DrapedPart[]; worn: WornCloth }>();

/** The garment draped on its wearer over `worn` (cloth already on it): sewn, let fall on the coarse cloth, then cut finer and settled. */
function drapeOn(request: DrapeRequest, wearer: MannequinRequest, worn?: WornCloth, beat?: () => void) {
  const { design, positions: coarse } = settleGarment(request, beat, worn);
  const { cut, state, form } = refineDrape(sewnGarmentOf(request.spec, wearer, request.construction, worn), coarse, wearer, { main: tunedFabric(request.fabric, request.tuning), pieces: request.pieceFabrics, contacts: request.pieceContacts }, undefined, undefined, beat);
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
  return { parts, state };
}

/** The garment worn underneath, draped first on the same body; its welded cloth is what the garment over it meets. */
function underOf({ under, mannequin }: DrapeRequest & Required<Pick<DrapeRequest, "under">>, beat?: () => void) {
  const key = JSON.stringify([under, mannequin]);
  const known = remembered.get(key);
  if (known) return known;
  const request = { spec: under.spec, fabric: under.fabric, mannequin };
  const { parts, state } = drapeOn(request, wearerOf(under.spec, mannequin), undefined, beat);
  const own = state.contact.own;
  const worn = { key, positions: state.positions.slice(0, own * 3), triangles: state.grain.triangles };
  for (const oldest of remembered.keys()) { if (remembered.size < UNDER_REMEMBERED) break; remembered.delete(oldest); }
  remembered.set(key, { parts, worn });
  return { parts, worn };
}

/**
 * The finished garment, ready to draw: every piece draped at rest (and cut finer at the end), its flat pattern shape, its threads and its
 * pattern lines. A garment worn underneath is draped first, on the same body, and this one is put on over its finished cloth.
 * `beat` is called often while it works.
 */
export function drapeGarment(request: DrapeRequest, beat?: () => void): DrapedGarment {
  const wearer = requestWearer(request);
  const below = request.under ? underOf({ ...request, under: request.under, mannequin: wearer.mannequin }, beat) : undefined;
  const { parts } = drapeOn(request, wearer, below?.worn, beat);
  return below ? { parts, under: below.parts } : { parts };
}
