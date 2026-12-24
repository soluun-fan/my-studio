import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { KIND_DEFAULT_LENGTH_CM } from "@/lib/constants";
import type { GarmentKind, GarmentSpec, Measurements } from "@/types/pattern";
import { garmentKind } from "./garmentKind";
import { JACKET_SLEEVE_CM } from "./jacketSleeve";
import { KIND_MEASUREMENT_FIELDS } from "./kindMeasurementFields";

/** Each of the garment's own measurements brought inside its range (a deel's 76 cm sleeve is no tee's). */
const withinKind = (measurements: Measurements, kind: GarmentKind): Measurements =>
  KIND_MEASUREMENT_FIELDS[kind].reduce((all, { key, min, max }) => { const value = all[key]; return value === undefined ? all : { ...all, [key]: Math.min(max, Math.max(min, value)) }; },
    // Only a хантааз keeps a shoulder width (D-106): a jacket on the same block takes the chart's.
    measurements.shoulder === undefined || KIND_MEASUREMENT_FIELDS[kind].some(({ key }) => key === "shoulder") ? measurements : { ...measurements, shoulder: undefined });

/**
 * Switches the spec to another garment; the length restarts at that garment's usual length (a tee's 70 cm is no skirt), and a
 * deel's sleeve at a deel's.
 * Only a dress has the open necklines (scoop, square, boat, off the shoulder); any other garment takes the crew neck instead.
 * Points moved, pieces scaled and pieces placed by hand belong to the garment they were changed on, so they are left behind.
 * Picking a garment after starting from nothing (`isDrawnOnly`) drafts it again, the drawn pieces kept.
 */
export function applyGarmentKind(spec: GarmentSpec, kind: GarmentKind): GarmentSpec {
  if (garmentKind(spec) === kind && !spec.isDrawnOnly) return spec;
  const isTeeNeck = spec.style.neckline === "crew" || spec.style.neckline === "vneck";
  // A tee's short sleeve is no jacket's: it starts from the chart's 58.5 (ALD p.13).
  // A deel's sleeve runs from centre back to the wrist: it restarts at the demo wearer's, as the length does.
  const sleeve = kind === "jacket" && spec.measurements.sleeve < JACKET_SLEEVE_CM.shortest ? JACKET_SLEEVE_CM.usual
    : kind === "deel" ? DEEL_DEMO_INPUT.measurements.sleeve : spec.measurements.sleeve;
  const neckline = kind !== "dress" && !isTeeNeck ? "crew" : spec.style.neckline;
  return { ...spec, isDrawnOnly: undefined, pointMoves: undefined, pieceScales: undefined, pieceParticles: undefined, outlineEdits: undefined, arrangement: undefined, kind, style: { ...spec.style, neckline }, measurements: withinKind({ ...spec.measurements, sleeve, length: KIND_DEFAULT_LENGTH_CM[kind] }, kind) };
}
